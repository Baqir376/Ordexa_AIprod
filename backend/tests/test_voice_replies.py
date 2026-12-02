"""Shops answer and add to an open order by voice note, the way they talk: "pehla wala", "doosri wali", "aur 2 botal
calpol bhi". The voice note is heard once and handled exactly like the same words typed."""

import base64
import json

import pytest

from ordexa.config import get_settings
from ordexa.modules.ai import groq
from ordexa.modules.ai import service as ai
from ordexa.modules.ai.voice import Hearing
from ordexa.modules.channels import service as channels

SHOP = "+923001110102"
OGG = base64.b64encode(b"OggS" + b"\x00" * 200).decode()


def say(biz, text="", **media):
    r = biz.post("/api/v1/channels/whatsapp/simulate", json={"phone": SHOP, "text": text, **media})
    assert r.status_code == 200, r.text
    return r.json()


def voice(biz):
    return say(biz, "", media_kind="audio", media_base64=OGG, media_type="audio/ogg")


def verified(biz):
    for m in ("hi", "1", "102"):
        say(biz, m)


def chat(biz):
    return biz.get(f"/api/v1/channels/whatsapp/messages?phone={SHOP}").json()


@pytest.fixture
def heard(monkeypatch):
    """What the voice note will be heard as (speech recognition itself is tested in test_voice_pipeline.py)."""
    said = {}

    def fake_hear(session, tenant_id, data, mime):
        return Hearing(text=said["text"], language="ur", confidence=said.get("confidence", 0.8))

    monkeypatch.setattr(channels, "_hear", fake_hear)
    return said


@pytest.mark.parametrize(
    ("text", "pick"),
    [
        ("2", 2), ("do", 2), ("number do", 2), ("Doosra wala, bhai.", 2), ("doosri wali", 2), ("دوسرا والا", 2),
        ("۲", 2), ("2nd", 2), ("pehla", 1), ("Pehli wali ji", 1), ("پہلا", 1), ("ایک", 1), ("teesra wala", 3),
        ("تیسری", 3), ("second one", None), ("kal", None), ("10 box panadol", None),
    ],
)  # fmt: skip
def test_spoken_choices(text, pick):
    assert ai._choice(text) == pick


def test_spoken_quantity_and_yes():
    assert ai._number("Paanch, bhai.") == 5 and ai._number("دس") == 10 and ai._number("5 box ji") == 5
    assert ai.spoken("Haan, ji.") == "haan ji" and ai.spoken("Haan, ji.") in ai.YES_WORDS


def test_voice_answer_picks_the_option(make_biz, heard):
    biz = make_biz()
    verified(biz)
    first = say(biz, "3 box panadol aur 2 botal calpol")["ai_order"]
    assert first["status"] == "needs_review"
    heard["text"] = "Doosra wala, bhai."  # "2) Panadol Extra Tablets", said instead of typed
    r = voice(biz)
    assert r["ai_order"] is None and "update ho gaya" in r["bot_replies"][0]
    orders = biz.get("/api/v1/ai/orders").json()
    assert len(orders) == 1 and orders[0]["status"] == "draft_ready"
    o = biz.get(f"/api/v1/ai/orders/{first['id']}").json()
    assert o["lines"][0]["product_name"] == "Panadol Extra Tablets" and o["lines"][0]["resolution"] == "customer"
    assert any(t["step"] == "shop_voice_reply" and t["message"] == "Doosra wala, bhai." for t in o["trace"])
    # the chat shows what was heard, and plays this voice note (not the order's)
    msg = next(m for m in chat(biz) if m["direction"] == "in" and m["body"].startswith("[audio]"))
    assert msg["body"] == "[audio] Doosra wala, bhai." and msg["media"]["kind"] == "audio"
    clip = biz.get(msg["media"]["path"])
    assert clip.status_code == 200 and clip.content.startswith(b"OggS")


def test_voice_answer_in_urdu_script(make_biz, heard):
    biz = make_biz()
    verified(biz)
    say(biz, "3 box panadol aur 2 botal calpol")
    heard["text"] = "پہلا والا"
    r = voice(biz)
    assert r["ai_order"] is None and "update ho gaya" in r["bot_replies"][0]


def test_voice_adds_to_the_open_order(make_biz, heard):
    biz = make_biz()
    verified(biz)
    first = say(biz, "5 box brufen")["ai_order"]
    heard["text"] = "aur 2 botal calpol bhi"
    r = voice(biz)
    assert r["ai_order"] is None  # added to the open order, not a second order
    assert len(biz.get("/api/v1/ai/orders").json()) == 1
    names = [ln["product_name"] for ln in biz.get(f"/api/v1/ai/orders/{first['id']}").json()["lines"]]
    assert any(n and n.startswith("Calpol") for n in names) and len(names) == 2


def test_unclear_voice_reply_is_never_guessed(make_biz, heard):
    biz = make_biz()
    verified(biz)
    first = say(biz, "3 box panadol aur 2 botal calpol")["ai_order"]
    heard.update(text="doosra", confidence=0.2)  # hard to hear: do not pick an option on it
    r = voice(biz)
    assert r["ai_order"] is None and r["bot_replies"][0] == channels.UNCLEAR_VOICE_REPLY
    o = biz.get(f"/api/v1/ai/orders/{first['id']}").json()
    assert o["status"] == "needs_review" and o["lines"][0]["resolution"] == "ambiguous"
    assert any(t["step"] == "shop_voice_unclear" for t in o["trace"])


def test_new_voice_order_is_heard_once(make_biz, monkeypatch):
    """A voice note with a new order while another is open becomes its own order, and speech recognition runs once."""
    calls = []
    lines = [{"phrase": "flagyl 400", "quantity": 4, "unit": "box", "note": None}]
    content = json.dumps(
        {"lines": lines, "customer_hint": None, "delivery_note": None, "language": "roman_ur",
         "contains_instructions": False, "non_order_text": None}
    )  # fmt: skip

    def fake_post(path, body, content_type, timeout=60):
        calls.append(path)
        if path == "/audio/transcriptions":
            return {"text": "char dabbe flagyl 400 bhej do", "language": "urdu",
                    "segments": [{"text": "char dabbe flagyl 400 bhej do", "avg_logprob": -0.2, "no_speech_prob": 0.01}]}  # fmt: skip
        return {"choices": [{"finish_reason": "stop", "message": {"content": content}}], "usage": {}}

    monkeypatch.setenv("GROQ_API_KEY", "gsk_test")
    monkeypatch.setenv("ORDEXA_AI_PROVIDER", "auto")
    monkeypatch.setenv("ORDEXA_AI_INLINE", "true")
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)
    get_settings.cache_clear()
    monkeypatch.setattr(groq, "_post", fake_post)
    monkeypatch.setattr(channels.conversation, "handle_reply", lambda session, req, text: None)  # "not about it"
    try:
        biz = make_biz()
        verified(biz)
        say(biz, "5 box brufen")
        r = voice(biz)
        assert r["ai_order"] is not None
        assert calls.count("/audio/transcriptions") == 1
        o = biz.get(f"/api/v1/ai/orders/{r['ai_order']['id']}").json()
        assert o["transcript"] == "char dabbe flagyl 400 bhej do" and o["kind"] == "audio"
        assert sum(t["step"] == "speech_to_text" for t in o["trace"]) == 1
    finally:
        get_settings.cache_clear()
