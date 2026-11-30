"""Public "try it" endpoint for the website's workspace (/app): anyone can send a text order, a voice note or a photo
and see exactly what Ordexa reads from it, matched against the demo business's catalogue.

It runs the real pipeline (speech-to-text, AI reading, guardrails, catalogue matching, questions) inside a database
transaction that is always rolled back, so nothing is stored. Off unless ORDEXA_PUBLIC_TRY_TENANT names a business.
Per-visitor and daily limits protect the free AI quota; sizes are capped.
"""

from __future__ import annotations

import base64
import threading
import time
import uuid
from collections import defaultdict, deque
from decimal import Decimal

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from ordexa.config import get_settings
from ordexa.modules.ai import service
from ordexa.modules.ai.models import AiAttachment
from ordexa.modules.catalogue.models import Product
from ordexa.modules.customers.models import Customer
from ordexa.modules.tenants.models import Tenant
from ordexa.shared.db import get_session
from ordexa.shared.errors import ErrorCode, OrdexaError

router = APIRouter(prefix="/api/v1/public", tags=["public"])

MAX_TEXT = 600
MAX_BYTES = {"image": 4_000_000, "audio": 1_500_000}  # a phone photo; about a minute of WhatsApp voice
IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
AUDIO_TYPES = {
    "audio/ogg", "audio/opus", "audio/mpeg", "audio/mp4", "audio/aac", "audio/wav", "audio/x-wav", "audio/webm", "audio/flac",
}  # fmt: skip


class _Limiter:
    """In-memory sliding windows: per visitor per minute and per day, plus a site-wide daily cap."""

    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.hits: dict[str, deque[float]] = defaultdict(deque)
        self.all: deque[float] = deque()

    def check(self, key: str, per_minute: int, per_day: int, site_per_day: int) -> None:
        now = time.time()
        with self.lock:
            q = self.hits[key]
            while q and now - q[0] > 86400:
                q.popleft()
            while self.all and now - self.all[0] > 86400:
                self.all.popleft()
            if sum(1 for t in q if now - t < 60) >= per_minute:
                raise OrdexaError(ErrorCode.RATE_LIMITED, "Too many tries in a minute. Wait a few seconds and try again.")
            if len(q) >= per_day:
                raise OrdexaError(
                    ErrorCode.RATE_LIMITED, "You have reached today's limit for the public demo. Download the app to keep going."
                )
            if len(self.all) >= site_per_day:
                raise OrdexaError(
                    ErrorCode.RATE_LIMITED, "The public demo is busy today. Download the app to try it on your laptop."
                )
            q.append(now)
            self.all.append(now)


limiter = _Limiter()


class TryIn(BaseModel):
    kind: str = Field(pattern="^(text|image|audio)$")
    text: str = Field(default="", max_length=MAX_TEXT)
    media_base64: str | None = Field(default=None, max_length=6_000_000)
    media_type: str | None = Field(default=None, max_length=60)


def _visitor(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for", "")
    return (fwd.split(",")[0].strip() if fwd else "") or (request.client.host if request.client else "unknown")


@router.get("/try")
def try_info(session: Session = Depends(get_session)):
    """Lets the website check that the live demo is on (and wake a sleeping free server)."""
    code = get_settings().public_try_tenant
    tenant = session.scalar(select(Tenant).where(Tenant.code == code)) if code else None
    if tenant is None:
        return {"enabled": False}
    products = session.query(Product).filter(Product.tenant_id == tenant.id, Product.is_active.is_(True)).count()
    return {"enabled": True, "business": tenant.name, "products": products}


@router.post("/try")
def try_order(body: TryIn, request: Request, session: Session = Depends(get_session)):
    s = get_settings()
    tenant = session.scalar(select(Tenant).where(Tenant.code == s.public_try_tenant)) if s.public_try_tenant else None
    if tenant is None:
        raise OrdexaError(ErrorCode.NOT_FOUND, "the public demo is not switched on")
    limiter.check(_visitor(request), s.public_try_per_minute, s.public_try_per_day, s.public_try_site_per_day)

    data = None
    if body.kind != "text":
        allowed = IMAGE_TYPES if body.kind == "image" else AUDIO_TYPES
        mime = (body.media_type or "").split(";")[0].strip().lower()
        if mime not in allowed:
            raise OrdexaError(ErrorCode.VALIDATION_ERROR, f"unsupported {body.kind} type: {mime or 'unknown'}")
        try:
            data = base64.b64decode(body.media_base64 or "", validate=True)
        except ValueError as exc:
            raise OrdexaError(ErrorCode.VALIDATION_ERROR, "the file is not valid base64") from exc
        if not data:
            raise OrdexaError(ErrorCode.VALIDATION_ERROR, "attach a photo or a voice note")
        if len(data) > MAX_BYTES[body.kind]:
            raise OrdexaError(ErrorCode.VALIDATION_ERROR, f"the {body.kind} is too large")
    elif not body.text.strip():
        raise OrdexaError(ErrorCode.VALIDATION_ERROR, "type an order")

    started = time.perf_counter()
    try:
        attachment_id = None
        if data is not None:
            att = AiAttachment(tenant_id=tenant.id, media_type=mime, size=len(data), data=data)
            session.add(att)
            session.flush()
            attachment_id = att.id
        # a known shop, so the reply shows what the shop would be asked on WhatsApp
        shop = session.scalar(select(Customer).where(Customer.tenant_id == tenant.id).order_by(Customer.code).limit(1))
        req, _ = service.submit(
            session,
            tenant_id=tenant.id,
            text=body.text,
            source="web",
            source_message_id=f"try.{uuid.uuid4()}",
            customer_id=shop.id if shop else None,
            kind={"text": "text", "image": "image", "audio": "audio"}[body.kind],
            attachment_id=attachment_id,
        )
        req = service.process_request(session, req.id)
        out = _result(session, tenant, req)
    finally:
        session.rollback()  # the demo never stores anything
    out["elapsed_ms"] = round((time.perf_counter() - started) * 1000)
    return out


def _result(session: Session, tenant: Tenant, req) -> dict:
    ids = {uuid.UUID(c["product_id"]) for ln in req.lines for c in ln.get("candidates", []) if c.get("product_id")}
    prices = dict(session.execute(select(Product.id, Product.sale_price).where(Product.id.in_(ids))).all()) if ids else {}

    def money(v) -> float | None:
        return float(v) if isinstance(v, (Decimal, int, float, str)) and str(v) not in ("", "None") else None

    hearing = next((t for t in (req.trace or []) if t.get("step") == "speech_to_text"), None)
    steps = [
        {"step": t.get("step"), "model": t.get("extractor") or t.get("model"), "ms": t.get("ms") or t.get("duration_ms")}
        for t in (req.trace or [])
        if t.get("step")
    ]
    return {
        "business": tenant.name,
        "status": req.status,
        "model": req.extractor,
        "transcript": (hearing or {}).get("text"),
        "questions": req.questions or [],
        "warnings": [w.get("message") for w in (req.warnings or []) if isinstance(w, dict)],
        "steps": steps,
        "lines": [
            {
                "qty": ln.get("quantity"),
                "unit": ln.get("unit"),
                "heard": ln.get("phrase"),
                "readAs": ln.get("read_as"),
                "ambiguous": "ambiguous" in (ln.get("issues") or []),
                "issues": ln.get("issues") or [],
                "product": ln.get("product_name"),
                "price": money(ln.get("unit_price")),
                "score": round(ln["score"], 2) if ln.get("score") else None,
                "options": [
                    {
                        "name": c["name"],
                        "score": round(c.get("score") or 0, 2),
                        "price": money(prices.get(uuid.UUID(c["product_id"]))),
                    }
                    for c in (ln.get("candidates") or [])[:4]
                    if c.get("product_id")
                ],
            }
            for ln in req.lines
        ],
    }
