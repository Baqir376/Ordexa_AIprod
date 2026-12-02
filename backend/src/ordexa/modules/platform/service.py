"""Who may use Ordexa: businesses ask to join from the app, an Ordexa owner approves them in the Owner dashboard.

* A request creates nothing usable: until approval, signing in with the requested business code is refused
  ("waiting for approval"), so downloading the app is not enough to get in.
* Approval creates the business exactly like the CLI does (business + Administrator with the password they chose +
  main branch + main warehouse).
* An owner can suspend a business: its sign-ins and every existing session (desktops included) stop working until it
  is restored.
Owner sessions use their own token audience, so an owner token is never accepted as a business user's and the reverse.
"""

from __future__ import annotations

import re
import uuid
from dataclasses import dataclass
from datetime import timedelta

import jwt
from fastapi import Header
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ordexa.config import get_settings
from ordexa.modules.audit.models import record
from ordexa.modules.platform.models import BusinessRequest, PlatformOwner
from ordexa.modules.tenants.models import Tenant
from ordexa.modules.tenants.service import CODE_RE, create_tenant
from ordexa.shared.db import get_sessionmaker, utcnow
from ordexa.shared.errors import ErrorCode, OrdexaError
from ordexa.shared.security import hash_password, verify_password

OWNER_AUDIENCE = "ordexa-owner"
OWNER_TTL = timedelta(hours=8)
PHONE_RE = re.compile(r"^\+?[0-9][0-9 -]{6,18}[0-9]$")


# ------------------------------------------------------------------ businesses asking to join


def request_access(
    session: Session,
    *,
    business_name: str,
    business_code: str,
    owner_name: str,
    phone: str,
    password: str,
    email: str | None = None,
    city: str | None = None,
    message: str | None = None,
    source_ip: str | None = None,
) -> BusinessRequest:
    code = business_code.strip().lower()
    if not CODE_RE.match(code):
        raise OrdexaError(
            ErrorCode.VALIDATION_ERROR, "business code: 3-40 characters, lowercase letters, digits and '-', e.g. ali-pharma"
        )
    if not PHONE_RE.match(phone.strip()):
        raise OrdexaError(ErrorCode.VALIDATION_ERROR, "phone number: digits only, e.g. +92 300 1234567")
    if len(password) < 8:
        raise OrdexaError(ErrorCode.VALIDATION_ERROR, "password must be at least 8 characters")
    taken = session.scalar(select(Tenant.id).where(Tenant.code == code)) or session.scalar(
        select(BusinessRequest.id).where(BusinessRequest.business_code == code, BusinessRequest.status == "pending")
    )
    if taken:
        raise OrdexaError(ErrorCode.CONFLICT, f"the business code '{code}' is already taken; choose another")
    req = BusinessRequest(
        business_name=business_name.strip(),
        business_code=code,
        owner_name=owner_name.strip(),
        phone=phone.strip(),
        email=(email or "").strip() or None,
        city=(city or "").strip() or None,
        message=(message or "").strip()[:2000] or None,
        password_hash=hash_password(password),
        source_ip=source_ip,
    )
    session.add(req)
    session.flush()
    return req


def request_out(r: BusinessRequest, *, full: bool = False) -> dict:
    out = {
        "id": str(r.id),
        "business_name": r.business_name,
        "business_code": r.business_code,
        "admin_username": r.admin_username,
        "status": r.status,
        "decision_note": r.decision_note,
        "created_at": r.created_at.isoformat() if r.created_at else None,
        "decided_at": r.decided_at.isoformat() if r.decided_at else None,
    }
    if full:  # owner view only: contact details stay private
        out.update(owner_name=r.owner_name, phone=r.phone, email=r.email, city=r.city, message=r.message, source_ip=r.source_ip)
    return out


def sign_in_block(session: Session, code: str) -> str | None:
    """Why a business code cannot sign in yet (pending / rejected request, suspended business), or None."""
    tenant = session.scalar(select(Tenant).where(Tenant.code == code))
    if tenant is not None:
        if tenant.status == "suspended":
            return "This business is suspended. Please contact Ordexa."
        return None
    last = session.scalar(
        select(BusinessRequest).where(BusinessRequest.business_code == code).order_by(BusinessRequest.created_at.desc())
    )
    if last is None:
        return None
    if last.status == "pending":
        return "This business is waiting for approval by Ordexa. You can sign in as soon as it is approved."
    if last.status == "rejected":
        return "This business was not approved." + (f" Reason: {last.decision_note}" if last.decision_note else "")
    return None


# ------------------------------------------------------------------ owners


@dataclass(frozen=True)
class Owner:
    id: uuid.UUID
    username: str
    full_name: str


def create_owner(session: Session, *, username: str, password: str, full_name: str) -> PlatformOwner:
    uname = username.strip().lower()
    if not re.fullmatch(r"[a-z0-9._-]{3,60}", uname):
        raise OrdexaError(ErrorCode.VALIDATION_ERROR, "username: 3-60 letters, digits, '.', '_' or '-'")
    if len(password) < 10:
        raise OrdexaError(ErrorCode.VALIDATION_ERROR, "owner password must be at least 10 characters")
    if session.scalar(select(PlatformOwner).where(PlatformOwner.username == uname)):
        raise OrdexaError(ErrorCode.CONFLICT, f"owner '{uname}' already exists")
    o = PlatformOwner(username=uname, full_name=full_name.strip() or uname, password_hash=hash_password(password))
    session.add(o)
    session.flush()
    return o


def owner_login(session: Session, *, username: str, password: str) -> dict:
    from ordexa.modules.identity.service import _record_failure, _throttled

    key = ("__ordexa_owner__", username.strip().lower())
    if _throttled(key):
        raise OrdexaError(ErrorCode.RATE_LIMITED, "too many failed sign-ins; wait 15 minutes and try again")
    o = session.scalar(select(PlatformOwner).where(PlatformOwner.username == key[1]))
    if o is None or not o.is_active or not verify_password(o.password_hash, password):
        _record_failure(key)
        raise OrdexaError(ErrorCode.AUTHENTICATION_REQUIRED, "invalid username or password")
    o.last_login_at = utcnow()
    now = utcnow()
    exp = now + OWNER_TTL
    token = jwt.encode(
        {"sub": str(o.id), "aud": OWNER_AUDIENCE, "iat": int(now.timestamp()), "exp": int(exp.timestamp())},
        get_settings().jwt_secret,
        algorithm="HS256",
    )
    return {
        "access_token": token,
        "expires_at": int(exp.timestamp()),
        "owner": {"username": o.username, "full_name": o.full_name},
    }


def current_owner(authorization: str | None = Header(default=None)) -> Owner:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise OrdexaError(ErrorCode.AUTHENTICATION_REQUIRED, "sign in to the Owner dashboard")
    try:
        claims = jwt.decode(
            authorization.split(" ", 1)[1], get_settings().jwt_secret, algorithms=["HS256"], audience=OWNER_AUDIENCE
        )
    except jwt.PyJWTError as exc:
        raise OrdexaError(ErrorCode.AUTHENTICATION_REQUIRED, "your session has ended; sign in again") from exc
    with get_sessionmaker()() as s:
        o = s.get(PlatformOwner, uuid.UUID(claims["sub"]))
        if o is None or not o.is_active:
            raise OrdexaError(ErrorCode.AUTHENTICATION_REQUIRED, "your session has ended; sign in again")
        return Owner(o.id, o.username, o.full_name)


# ------------------------------------------------------------------ owner decisions


def _pending(session: Session, request_id: uuid.UUID) -> BusinessRequest:
    r = session.get(BusinessRequest, request_id, with_for_update=True)
    if r is None:
        raise OrdexaError(ErrorCode.NOT_FOUND, "request not found")
    if r.status != "pending":
        raise OrdexaError(ErrorCode.CONFLICT, f"this request was already {r.status}")
    return r


def approve(session: Session, owner: Owner, request_id: uuid.UUID, *, plan: str = "basic", max_devices: int = 2) -> Tenant:
    r = _pending(session, request_id)
    tenant = create_tenant(
        session,
        code=r.business_code,
        name=r.business_name,
        admin_username=r.admin_username,
        admin_password_hash=r.password_hash,
        admin_full_name=r.owner_name,
        license_plan=plan,
        max_devices=max_devices,
    )
    tenant.phone = r.phone
    r.status, r.decided_at, r.decided_by, r.tenant_id = "approved", utcnow(), owner.id, tenant.id
    record(session, tenant_id=tenant.id, action="tenant.approved", entity_type="tenant", entity_id=tenant.id,
           data={"request": str(r.id), "by_owner": owner.username, "plan": plan, "max_devices": max_devices})  # fmt: skip
    return tenant


def reject(session: Session, owner: Owner, request_id: uuid.UUID, note: str | None) -> BusinessRequest:
    r = _pending(session, request_id)
    r.status, r.decided_at, r.decided_by = "rejected", utcnow(), owner.id
    r.decision_note = (note or "").strip()[:500] or None
    return r


def set_business_status(session: Session, owner: Owner, tenant_id: uuid.UUID, status: str) -> Tenant:
    if status not in ("active", "suspended"):
        raise OrdexaError(ErrorCode.VALIDATION_ERROR, "status is active or suspended")
    t = session.get(Tenant, tenant_id)
    if t is None:
        raise OrdexaError(ErrorCode.NOT_FOUND, "business not found")
    t.status = status
    record(session, tenant_id=t.id, action=f"tenant.{'suspended' if status == 'suspended' else 'restored'}",
           entity_type="tenant", entity_id=t.id, data={"by_owner": owner.username})  # fmt: skip
    return t


def businesses(session: Session) -> list[dict]:
    from ordexa.modules.devices.models import Device
    from ordexa.modules.identity.models import User

    devices = dict(session.execute(select(Device.tenant_id, func.count()).group_by(Device.tenant_id)).all())
    synced = dict(session.execute(select(Device.tenant_id, func.max(Device.last_sync_at)).group_by(Device.tenant_id)).all())
    users = dict(session.execute(select(User.tenant_id, func.count()).group_by(User.tenant_id)).all())
    out = []
    for t in session.scalars(select(Tenant).order_by(Tenant.created_at.desc())):
        last = synced.get(t.id)
        out.append({
            "id": str(t.id), "code": t.code, "name": t.name, "status": t.status, "plan": t.license_plan,
            "max_devices": t.max_devices, "devices": devices.get(t.id, 0), "users": users.get(t.id, 0),
            "phone": t.phone, "created_at": t.created_at.isoformat() if t.created_at else None,
            "last_sync_at": last.isoformat() if last else None,
        })  # fmt: skip
    return out


def overview(session: Session) -> dict:
    from ordexa.modules.devices.models import Device

    count = lambda q: session.scalar(select(func.count()).select_from(q.subquery()))  # noqa: E731
    return {
        "pending": count(select(BusinessRequest.id).where(BusinessRequest.status == "pending")),
        "businesses": count(select(Tenant.id)),
        "active": count(select(Tenant.id).where(Tenant.status == "active")),
        "suspended": count(select(Tenant.id).where(Tenant.status == "suspended")),
        "devices": count(select(Device.id)),
    }
