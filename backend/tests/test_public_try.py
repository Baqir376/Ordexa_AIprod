"""Public website demo (/api/v1/public/try): reads with the real pipeline, stores nothing, limited per visitor."""

import pytest
from sqlalchemy import func, select

from ordexa.config import get_settings
from ordexa.modules.ai import public
from ordexa.modules.ai.models import AiAttachment, AiOrderRequest
from ordexa.shared.db import get_sessionmaker


@pytest.fixture
def on(make_biz, monkeypatch):
    make_biz("demo", "Demo Pharma")
    monkeypatch.setattr(get_settings(), "public_try_tenant", "demo")
    monkeypatch.setattr(get_settings(), "public_try_per_minute", 3)
    public.limiter.hits.clear()
    public.limiter.all.clear()


def _stored() -> tuple[int, int]:
    with get_sessionmaker()() as s:
        count = lambda m: s.scalar(select(func.count()).select_from(m))  # noqa: E731
        return count(AiOrderRequest), count(AiAttachment)


def test_off_by_default(client):
    assert client.get("/api/v1/public/try").json() == {"enabled": False}
    assert client.post("/api/v1/public/try", json={"kind": "text", "text": "10 panadol"}).status_code == 404


def test_reads_a_text_order_and_stores_nothing(client, on):
    info = client.get("/api/v1/public/try").json()
    assert info["enabled"] and info["products"] > 0
    r = client.post("/api/v1/public/try", json={"kind": "text", "text": "bhai 3 panadol 500 aur 2 calpol bhej do"})
    assert r.status_code == 200, r.text
    body = r.json()
    names = " ".join((ln["product"] or "") + " ".join(o["name"] for o in ln["options"]) for ln in body["lines"])
    assert "Panadol" in names and "Calpol" in names
    assert all(o["price"] is not None for ln in body["lines"] for o in ln["options"])
    assert _stored() == (0, 0)


def test_photo_without_ai_key_is_accepted_and_not_stored(client, on):
    import base64

    png = base64.b64encode(b"\x89PNG\r\n\x1a\n" + b"0" * 64).decode()
    r = client.post("/api/v1/public/try", json={"kind": "image", "media_base64": png, "media_type": "image/png"})
    assert r.status_code == 200, r.text
    assert _stored() == (0, 0)


def test_limits_and_validation(client, on):
    bad = {"kind": "image", "media_base64": "AAAA", "media_type": "text/html"}
    assert client.post("/api/v1/public/try", json=bad).status_code == 422
    assert client.post("/api/v1/public/try", json={"kind": "text", "text": "x" * 601}).status_code == 422
    codes = [client.post("/api/v1/public/try", json={"kind": "text", "text": "2 brufen"}).status_code for _ in range(4)]
    assert codes[-1] == 429
