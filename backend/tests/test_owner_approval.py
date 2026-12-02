"""Nobody gets into Ordexa by downloading the app: a new business asks to join, an Ordexa owner approves it in the
Owner dashboard, and only then can it sign in. Owners can suspend a business, which ends its sessions too."""

import pytest

from ordexa.modules.platform import api as platform_api
from ordexa.modules.platform.service import create_owner
from ordexa.shared.db import get_sessionmaker

OWNER_PW = "owner-pass-2026!"
SIGNUP = {
    "business_name": "Rehman Pharma Distributors",
    "business_code": "rehman-pharma",
    "owner_name": "Abdul Rehman",
    "phone": "+92 300 1234567",
    "password": "rehman-pass-1",
    "city": "Lahore",
    "message": "2 counters, using Excel now",
}


@pytest.fixture(autouse=True)
def fresh_limits():
    platform_api._signups.hits.clear()
    platform_api._signups.all.clear()


def owner(client):
    with get_sessionmaker()() as s:
        create_owner(s, username="baqir", password=OWNER_PW, full_name="Baqir Raza")
        s.commit()
    r = client.post("/api/v1/owner/login", json={"username": "baqir", "password": OWNER_PW})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def sign_in(client, code="rehman-pharma", password="rehman-pass-1"):
    return client.post("/api/v1/auth/login", json={"tenant_code": code, "username": "admin", "password": password})


def test_request_then_approval_then_sign_in(client):
    r = client.post("/api/v1/signup", json=SIGNUP)
    assert r.status_code == 201, r.text
    req = r.json()
    assert req["status"] == "pending" and "phone" not in req  # contact details are not echoed publicly

    # downloading the app and asking is not enough: the code cannot sign in yet
    r = sign_in(client)
    assert r.status_code == 403 and "waiting for approval" in r.json()["error"]["message"]

    h = owner(client)
    pending = client.get("/api/v1/owner/requests?status=pending", headers=h).json()
    assert [p["business_code"] for p in pending] == ["rehman-pharma"] and pending[0]["phone"] == "+92 300 1234567"
    assert client.get("/api/v1/owner/overview", headers=h).json()["pending"] == 1

    r = client.post(f"/api/v1/owner/requests/{req['id']}/approve", json={"plan": "advance", "max_devices": 3}, headers=h)
    assert r.status_code == 200, r.text
    assert client.get(f"/api/v1/signup/{req['id']}").json()["status"] == "approved"

    r = sign_in(client)  # the password they chose when asking
    assert r.status_code == 200, r.text
    assert r.json()["tenant"]["code"] == "rehman-pharma" and r.json()["user"]["full_name"] == "Abdul Rehman"
    biz = next(b for b in client.get("/api/v1/owner/businesses", headers=h).json() if b["code"] == "rehman-pharma")
    assert biz["status"] == "active" and biz["plan"] == "advance" and biz["max_devices"] == 3
    # a decided request cannot be decided again
    assert client.post(f"/api/v1/owner/requests/{req['id']}/reject", json={}, headers=h).status_code == 409


def test_rejected_request_cannot_sign_in(client):
    req = client.post("/api/v1/signup", json=SIGNUP).json()
    h = owner(client)
    r = client.post(f"/api/v1/owner/requests/{req['id']}/reject", json={"note": "Could not verify the licence"}, headers=h)
    assert r.json()["status"] == "rejected"
    r = sign_in(client)
    assert r.status_code == 403 and "not approved" in r.json()["error"]["message"]
    assert "Could not verify the licence" in client.get(f"/api/v1/signup/{req['id']}").json()["decision_note"]


def test_codes_are_unique_and_input_is_checked(client, make_biz):
    make_biz()  # ali-chemist exists
    assert client.post("/api/v1/signup", json={**SIGNUP, "business_code": "ali-chemist"}).status_code == 409
    assert client.post("/api/v1/signup", json=SIGNUP).status_code == 201
    assert client.post("/api/v1/signup", json=SIGNUP).status_code == 409  # already asked for, still pending
    assert client.post("/api/v1/signup", json={**SIGNUP, "business_code": "Bad Code!"}).status_code == 422
    assert client.post("/api/v1/signup", json={**SIGNUP, "business_code": "other", "phone": "call me"}).status_code == 422


def test_owner_and_business_sessions_are_separate(client, make_biz):
    biz = make_biz()
    h = owner(client)
    # a business administrator cannot use the Owner dashboard
    assert client.get("/api/v1/owner/requests", headers=biz.headers).status_code == 401
    assert client.get("/api/v1/owner/requests").status_code == 401
    # an owner token is not a business session
    assert client.get("/api/v1/auth/me", headers=h).status_code == 401
    assert client.post("/api/v1/owner/login", json={"username": "baqir", "password": "wrong"}).status_code == 401


def test_suspending_a_business_ends_its_sessions(client, make_biz):
    biz = make_biz()
    assert biz.get("/api/v1/auth/me").status_code == 200
    h = owner(client)
    tid = next(b["id"] for b in client.get("/api/v1/owner/businesses", headers=h).json() if b["code"] == "ali-chemist")
    assert client.post(f"/api/v1/owner/businesses/{tid}/status", json={"status": "suspended"}, headers=h).status_code == 200
    r = biz.get("/api/v1/auth/me")
    assert r.status_code == 403 and "suspended" in r.json()["error"]["message"]
    assert sign_in(client, "ali-chemist", "x").status_code == 403
    client.post(f"/api/v1/owner/businesses/{tid}/status", json={"status": "active"}, headers=h)
    assert biz.get("/api/v1/auth/me").status_code == 200


def test_existing_businesses_keep_working(make_biz):
    """Businesses made before approval existed (like the judges' demo business) sign in as before."""
    biz = make_biz()
    assert biz.get("/api/v1/auth/me").status_code == 200
