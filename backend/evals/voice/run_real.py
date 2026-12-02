"""Real Pakistani speech (real/manifest.json from fetch_real.py) through Groq Whisper set up the old way and the
production way. results/real_<name>.json, resumable. Usage: run_real.py old prod raw_cat ; run_real.py report"""
import json, os, sys, time
from pathlib import Path

ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT.parents[1] / "src"))
from ordexa.modules.ai import phonetic  # noqa: E402
from run_groq import CAT, CAT_PROMPT, PROD_PROMPT, RES, prepare, transcribe  # noqa: E402

TAIL = "Products: " + ", ".join(CAT) + ". Units: box, dabba, patta, strip, carton, botal."
ROMAN_PROMPT = "Bhai jaan, das dabbe Augmentin aur paanch patte Risek bhej do. " + TAIL
DIGIT_PROMPT = "Bhai jaan, 10 dabbe Augmentin aur 5 patte Risek bhej do. " + TAIL  # numbers as digits, not words
URDU_PROMPT = "بھائی جان، دس ڈبے Augmentin اور پانچ پتے Risek بھیج دیں۔ " + TAIL

LANG = {"urdu": "ur", "english": "en", "hindi": "hi"}
CONFIGS = {
    "old": dict(prompt=PROD_PROMPT, pre=None, repair=False),  # production before the voice work
    "raw_cat": dict(prompt=CAT_PROMPT, pre=None, repair=True),
    "prod": dict(prompt=CAT_PROMPT, pre="fft", repair=True),  # what voice.hear() does now
    "roman": dict(prompt=ROMAN_PROMPT, pre="gentle", repair=True),
    "digits": dict(prompt=DIGIT_PROMPT, pre="gentle", repair=True),
    "urdup": dict(prompt=URDU_PROMPT, pre="gentle", repair=True),
    "gentle": dict(prompt=CAT_PROMPT, pre="gentle", repair=True),
    "norm": dict(prompt=CAT_PROMPT, pre="norm", repair=True),
}


def script(t):
    if any("ऀ" <= c <= "ॿ" for c in t): return "devanagari"
    if any("؀" <= c <= "ۿ" for c in t): return "urdu"
    if any(c.isalpha() and not c.isascii() for c in t): return "foreign"
    return "latin"


def call(clip, cfg, **kw):
    data, ctype, fname = prepare(ROOT / clip["file"], cfg["pre"])
    res = transcribe(data, ctype, fname, "whisper-large-v3", cfg["prompt"], kw.get("language"))
    time.sleep(3.1)
    segs = res.get("segments") or []
    return {"text": (res.get("text") or "").strip(), "language": res.get("language"),
            "avg_logprob": round(sum(s.get("avg_logprob", 0) for s in segs) / max(1, len(segs)), 3),
            "no_speech": round(max([s.get("no_speech_prob", 0) for s in segs] or [0]), 3)}


def run(name):
    cfg = CONFIGS[name]
    man = json.loads((ROOT / os.environ.get("MAN", "real/manifest.json")).read_text(encoding="utf-8"))
    out = RES / f"{os.environ.get('PREFIX', 'real_')}{name}.json"
    done = {r["id"]: r for r in json.loads(out.read_text(encoding="utf-8"))} if out.exists() else {}
    for clip in man:
        if clip["id"] in done: continue
        first = call(clip, cfg)
        rec = {**clip, **first, "passes": [dict(first)]}
        if cfg["repair"]:
            wrong = first["text"] and (LANG.get((first["language"] or "").lower(), "other") not in ("ur", "en", "hi") or script(first["text"]) == "foreign")
            if wrong:
                second = call(clip, cfg, language="ur")
                rec["passes"].append(second)
                if second["text"]: rec.update(second)
            if script(rec["text"]) == "devanagari":
                rec["text"] = phonetic.to_latin(rec["text"])
        done[clip["id"]] = rec
        out.write_text(json.dumps(list(done.values()), ensure_ascii=False, indent=1), encoding="utf-8")
    print(name, "done", len(done), flush=True)


def toks(t):
    return [s for s in (phonetic.skeleton(w) for w in phonetic.to_latin(t).split()) if s]


def ed(a, b):
    prev = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        cur = [i]
        for j, y in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x != y)))
        prev = cur
    return prev[-1]


def translated(r):
    """Urdu speech that came back as an English translation (not a transliteration)."""
    ur = sum(1 for w in r["ref"].split() if any("؀" <= c <= "ۿ" for c in w))
    return ur >= 0.5 * len(r["ref"].split()) and (r["language"] or "").lower() == "english"


def report(names):
    for n in names:
        p = RES / f"{os.environ.get('PREFIX', 'real_')}{n}.json"
        if not p.exists(): continue
        rows = json.loads(p.read_text(encoding="utf-8"))
        print(f"== {n} ({len(rows)} clips)")
        for g in ["ALL", "Std", "CS", "EngPk"]:
            rs = [r for r in rows if g == "ALL" or r["group"] == g]
            W = sum(ed(toks(r["text"]), toks(r["ref"])) for r in rs) / max(1, sum(len(toks(r["ref"])) for r in rs))
            C = sum(ed("".join(toks(r["text"])), "".join(toks(r["ref"]))) for r in rs) / max(1, sum(len("".join(toks(r["ref"]))) for r in rs))
            bad = sum(script(r["passes"][0]["text"]) in ("devanagari", "foreign") or LANG.get((r["passes"][0]["language"] or "").lower(), "x") not in ("ur", "en", "hi") for r in rs)
            transl = sum(r["group"] != "EngPk" and script(r["ref"]) == "urdu" and script(r["text"]) == "latin" and len(r["text"]) > 10 for r in rs)
            tr = sum(translated(r) for r in rs)
            print(f"  {g:6} translated {tr:3}  sound-WER {W*100:5.1f}  sound-CER {C*100:5.1f}  wrong-lang/script first pass {bad:3}  came out English/Latin {transl:3}")


if __name__ == "__main__":
    if sys.argv[1] == "report":
        report(sys.argv[2:] or list(CONFIGS))
    else:
        for n in sys.argv[1:]: run(n)
