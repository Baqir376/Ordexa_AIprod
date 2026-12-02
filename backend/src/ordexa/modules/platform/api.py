"""Public sign-up (from the Windows app) and the Owner dashboard's API."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from ordexa.modules.ai.public import _Limiter, _visitor
from ordexa.modules.platform import service
from ordexa.modules.platform.models import BusinessRequest
from ordexa.modules.platform.service import Owner, current_owner
from ordexa.shared.db import get_session
from ordexa.shared.errors import ErrorCode, OrdexaError

router = APIRouter(prefix="/api/v1", tags=["platform"])
_signups = _Limiter()


class SignupIn(BaseModel):
    business_name: str = Field(min_length=2, max_length=200)
    business_code: str = Field(min_length=3, max_length=40)
    owner_name: str = Field(min_length=2, max_length=200)
    phone: str = Field(min_length=7, max_length=30)
    password: str = Field(min_length=8, max_length=200)
    email: str | None = Field(default=None, max_length=200)
    city: str | None = Field(default=None, max_length=100)
    message: str | None = Field(default=None, max_length=2000)


@router.post("/signup", status_code=201)
def signup(body: SignupIn, request: Request, session: Session = Depends(get_session)):
    """A business asks to use Ordexa. Nothing can sign in with this code until an Ordexa owner approves it."""
    _signups.check(f"signup:{_visitor(request)}", per_minute=5, per_day=20, site_per_day=300)
    r = service.request_access(session, source_ip=_visitor(request), **body.model_dump())
    session.commit()
    return service.request_out(r)


@router.get("/signup/{request_id}")
def signup_status(request_id: uuid.UUID, session: Session = Depends(get_session)):
    """The app checks this while it waits (the id is only known to the device that asked)."""
    r = session.get(BusinessRequest, request_id)
    if r is None:
        raise OrdexaError(ErrorCode.NOT_FOUND, "request not found")
    return service.request_out(r)


# ------------------------------------------------------------------ Owner dashboard


class OwnerLoginIn(BaseModel):
    username: str = Field(min_length=1, max_length=60)
    password: str = Field(min_length=1, max_length=200)


class ApproveIn(BaseModel):
    plan: str = Field(default="basic", pattern="^(basic|advance|plus)$")
    max_devices: int = Field(default=2, ge=1, le=50)


class RejectIn(BaseModel):
    note: str | None = Field(default=None, max_length=500)


class StatusIn(BaseModel):
    status: str = Field(pattern="^(active|suspended)$")


@router.post("/owner/login")
def owner_login(body: OwnerLoginIn, session: Session = Depends(get_session)):
    out = service.owner_login(session, username=body.username, password=body.password)
    session.commit()
    return out


@router.get("/owner/me")
def owner_me(o: Owner = Depends(current_owner)):
    return {"username": o.username, "full_name": o.full_name}


@router.get("/owner/overview")
def owner_overview(_: Owner = Depends(current_owner), session: Session = Depends(get_session)):
    return service.overview(session)


@router.get("/owner/requests")
def owner_requests(status: str | None = None, _: Owner = Depends(current_owner), session: Session = Depends(get_session)):
    q = select(BusinessRequest).order_by(BusinessRequest.created_at.desc()).limit(500)
    if status:
        q = q.where(BusinessRequest.status == status)
    return [service.request_out(r, full=True) for r in session.scalars(q)]


@router.post("/owner/requests/{request_id}/approve")
def owner_approve(
    request_id: uuid.UUID, body: ApproveIn, o: Owner = Depends(current_owner), session: Session = Depends(get_session)
):
    t = service.approve(session, o, request_id, plan=body.plan, max_devices=body.max_devices)
    session.commit()
    return {"ok": True, "business": {"id": str(t.id), "code": t.code, "name": t.name}}


@router.post("/owner/requests/{request_id}/reject")
def owner_reject(
    request_id: uuid.UUID, body: RejectIn, o: Owner = Depends(current_owner), session: Session = Depends(get_session)
):
    r = service.reject(session, o, request_id, body.note)
    session.commit()
    return service.request_out(r, full=True)


@router.get("/owner/businesses")
def owner_businesses(_: Owner = Depends(current_owner), session: Session = Depends(get_session)):
    return service.businesses(session)


@router.post("/owner/businesses/{tenant_id}/status")
def owner_business_status(
    tenant_id: uuid.UUID, body: StatusIn, o: Owner = Depends(current_owner), session: Session = Depends(get_session)
):
    t = service.set_business_status(session, o, tenant_id, body.status)
    session.commit()
    return {"ok": True, "status": t.status}
