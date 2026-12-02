"""Platform level (the Ordexa team, not a business): owner accounts and businesses asking to join."""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from ordexa.shared.db import Base, TimestampMixin, new_id


class PlatformOwner(TimestampMixin, Base):
    """Someone from the Ordexa team who signs in to the Owner dashboard and approves businesses."""

    __tablename__ = "platform_owners"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=new_id)
    username: Mapped[str] = mapped_column(String(60), unique=True)
    full_name: Mapped[str] = mapped_column(String(200))
    password_hash: Mapped[str] = mapped_column(String(300))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class BusinessRequest(TimestampMixin, Base):
    """A business that downloaded Ordexa and asked for an account. Nothing exists for it until an owner approves:
    then the business, its Administrator (with the password chosen here) and its main branch are created."""

    __tablename__ = "business_requests"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=new_id)
    business_name: Mapped[str] = mapped_column(String(200))
    business_code: Mapped[str] = mapped_column(String(40), index=True)  # what they will type at sign-in
    owner_name: Mapped[str] = mapped_column(String(200))
    phone: Mapped[str] = mapped_column(String(30))
    email: Mapped[str | None] = mapped_column(String(200))
    city: Mapped[str | None] = mapped_column(String(100))
    message: Mapped[str | None] = mapped_column(Text)  # anything they want to tell us (how many PCs, which software today)
    admin_username: Mapped[str] = mapped_column(String(60), default="admin")
    password_hash: Mapped[str] = mapped_column(String(300))  # their Administrator password, hashed (argon2id)
    status: Mapped[str] = mapped_column(String(12), default="pending", index=True)  # pending | approved | rejected
    decision_note: Mapped[str | None] = mapped_column(String(500))  # shown to them when rejected
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    decided_by: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("platform_owners.id"))
    tenant_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("tenants.id"))
    source_ip: Mapped[str | None] = mapped_column(String(64))
