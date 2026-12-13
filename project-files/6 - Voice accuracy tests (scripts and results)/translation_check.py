"""Does an "English" hearing sound like a forced-Urdu hearing of the same note? A translation does not.
For every English-tagged clip in the given result files: hear it again with language=ur, store the similarity of the
two consonant outlines. results/transcheck.json (resumable)."""
import json, sys, time
from difflib import SequenceMatcher
from pathlib import Path
import run_real as R
from run_groq import RES, prepare, transcribe

out = RES / "transcheck.json"
done = {r["key"]: r for r in json.loads(out.read_text(encoding="utf-8"))} if out.exists() else {}


def outline(t):
    return " ".join(R.toks(t))


for f in sys.argv[1:]:
    for r in json.load(open(f, encoding="utf-8")):
        if (r["language"] or "").lower() != "english" or not r["text"]:
            continue
        key = f"{Path(f).stem}:{r['id']}"
        if key in done:
            continue
        data, ctype, fname = prepare(Path(R.ROOT) / r["file"], "gentle")
        ur = transcribe(data, ctype, fname, "whisper-large-v3", R.ROMAN_PROMPT, "ur").get("text", "").strip()
        time.sleep(3.1)
        sim = SequenceMatcher(None, outline(r["text"]), outline(ur)).ratio()
        trans = R.translated(r) if "ref" in r else None
        done[key] = {"key": key, "en": r["text"], "ur": ur, "sim": round(sim, 3), "translated": trans, "group": r.get("group")}
        out.write_text(json.dumps(list(done.values()), ensure_ascii=False, indent=1), encoding="utf-8")
rows = list(done.values())
for r in sorted(rows, key=lambda x: x["sim"]):
    print(f"{r['sim']:.2f} {str(r['translated']):5} {r['group']:6} {r['en'][:60]!r} | {r['ur'][:50]}")
