"""Real Pakistani speech: the UrduSpeech benchmark (huggingface.co/datasets/ASLP-lab/UrduSpeech, CC-BY-4.0), manually
checked transcripts. 199 clips, 79 speakers: standard Urdu, Urdu-English code-switched and Pakistani English, from
roadside interviews (street noise), films, dramas, comedy shows, news and YouTube reviews. Picks clips spread over
speakers, encodes them as 16 kbps WhatsApp Opus voice notes, writes real/manifest.json."""
import json, random, subprocess
from collections import defaultdict
from pathlib import Path

B = "https://huggingface.co/datasets/ASLP-lab/UrduSpeech/resolve/main/benchmark"
OUT = Path("real"); (OUT / "clips").mkdir(parents=True, exist_ok=True)
WANT = {
    "CS": {"ROADSIDE": 30, "COMEDYSHOW": 15, "FILM": 15, "DRAMA": 10, "YOUTUBEREVIEWS": 10},
    "Std": {"ROADSIDE": 25, "FILM": 15, "DRAMA": 15, "COMEDYSHOW": 15, "NEWS": 10},
    "EngPk": {"ROADSIDE": 19, "YOUTUBEREVIEWS": 12, "FILM": 9},
}
random.seed(7)
man = []
for sub, cat, n in [(s, c, n) for s, cs in WANT.items() for c, n in cs.items()]:
    tr = OUT / f"{sub}_{cat}.jsonl"
    if not tr.exists():
        subprocess.run(["curl", "-sfL", "--retry", "5", "-o", str(tr),
                        f"{B}/US-benchmark-{sub}/short/{cat}/clean_transcription.jsonl"], check=True)
    rows = [json.loads(l) for l in open(tr, encoding="utf-8") if l.strip()]
    rows = [r for r in rows if 1.5 <= float(r["Duration_seconds"]) <= 12 and len(r["ground_truth"].split()) >= 4]
    by = defaultdict(list)
    for r in rows: by[r["Speaker_id"]].append(r)
    for v in by.values(): random.shuffle(v)
    pick = []
    while len(pick) < n and any(by.values()):  # round-robin over speakers
        for k in list(by):
            if by[k] and len(pick) < n: pick.append(by[k].pop())
    for r in pick:
        cid = f"{sub}_{Path(r['Audio_Clip']).stem}"
        wav = OUT / "raw" / (cid + ".wav"); wav.parent.mkdir(exist_ok=True)
        if not wav.exists():
            subprocess.run(["curl", "-sfL", "--retry", "5", "--retry-all-errors", "--max-time", "120", "-o", str(wav),
                            f"{B}/US-benchmark-{sub}/short/{cat}/audio/{r['Audio_Clip']}"], check=True)
        ogg = OUT / "clips" / (cid + ".ogg")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-ac", "1", "-ar", "16000", "-c:a", "libopus",
                        "-b:a", "16k", "-application", "voip", str(ogg)], check=True)
        man.append({"id": cid, "group": sub, "cat": cat, "speaker": cat + r["Speaker_id"], "file": str(ogg), "ref": r["ground_truth"],
                    "dur": float(r["Duration_seconds"])})
json.dump(man, open(OUT / "manifest.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(man), {g: sum(m["group"] == g for m in man) for g in WANT}, len({m["speaker"] for m in man}), "speakers")
