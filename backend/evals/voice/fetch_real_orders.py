"""Real human speech for the parts of an order that matter: quantities (numbers) and medicine words.

No public recordings of Pakistani medicine orders exist, so this takes every clip of real Pakistani speech in the
UrduSpeech benchmark (huggingface.co/datasets/ASLP-lab/UrduSpeech, CC-BY-4.0, hand-checked transcripts) where people
say numbers or talk about medicine / doctors / pharmacies, spread over as many speakers as possible. Roadside
interviews, dramas, films, news, podcasts, vlogs: real voices, real rooms, real street noise. Each clip is sent as a
16 kbps WhatsApp Opus voice note. Writes real_orders/manifest.json (group = Std | CS | EngPk, tags = numbers | medical).
"""

import json
import random
import re
import subprocess
from collections import defaultdict
from pathlib import Path

from numbers_ur import values

B = "https://huggingface.co/datasets/ASLP-lab/UrduSpeech/resolve/main/benchmark"
CATS = "COMEDYSHOW DRAMA FILM INTERVIEWS NEWS PODCAST Podcast ROADSIDE VLOG YOUTUBEREVIEWS PROSES".split()
SUBSETS = ["Std", "CS", "EngPk"]
WANT_NUMBERS = {"Std": 80, "CS": 60, "EngPk": 20}
MED = set(
    "دوائی دوائیں دوا دواؤں دوائیاں گولی گولیاں ٹیبلٹ ٹیبلیٹ سیرپ شربت ڈاکٹر میڈیکل فارمیسی انجکشن ڈبہ ڈبے ڈبی کیپسول "
    "مریض ہسپتال بخار درد".split()
)
MED_EN = re.compile(r"\b(medicines?|tablets?|syrup|doctors?|pharmacy|medical|capsules?|injections?|fever|pain|hospital)\b", re.I)
OUT = Path(__file__).parent / "real_orders"
(OUT / "clips").mkdir(parents=True, exist_ok=True)
(OUT / "raw").mkdir(exist_ok=True)
TR = Path(__file__).parent / "real2"
TR.mkdir(exist_ok=True)
random.seed(11)


def rows():
    for sub in SUBSETS:
        for cat in CATS:
            f = TR / f"{sub}_{cat}.jsonl"
            if not f.exists():
                r = subprocess.run(["curl", "-sfL", "--retry", "3", "-o", str(f),
                                    f"{B}/US-benchmark-{sub}/short/{cat}/clean_transcription.jsonl"])  # fmt: skip
                if r.returncode != 0:
                    f.unlink(missing_ok=True)
                    continue
            for line in open(f, encoding="utf-8"):
                if line.strip():
                    yield sub, cat, json.loads(line)


def medical(t: str) -> bool:
    return bool(set(re.findall(r"[\w']+", t)) & MED or MED_EN.search(t))


def spread(cands: list, n: int) -> list:
    """Round-robin over speakers, so no one voice dominates."""
    by = defaultdict(list)
    for c in cands:
        by[(c[1], c[2]["Speaker_id"])].append(c)
    for v in by.values():
        random.shuffle(v)
    keys = list(by)
    random.shuffle(keys)
    pick = []
    while len(pick) < n and any(by[k] for k in keys):
        for k in keys:
            if by[k] and len(pick) < n:
                pick.append(by[k].pop())
    return pick


def main():
    ok = [(s, c, r) for s, c, r in rows() if 1.5 <= float(r["Duration_seconds"]) <= 15 and len(r["ground_truth"].split()) >= 3]
    med = [x for x in ok if medical(x[2]["ground_truth"])]
    taken = {x[2]["Audio_Clip"] + x[0] for x in med}
    picks = [(x, "medical") for x in med]
    for sub, n in WANT_NUMBERS.items():
        num = [x for x in ok if x[0] == sub and values(x[2]["ground_truth"]) and x[2]["Audio_Clip"] + sub not in taken]
        picks += [(x, "numbers") for x in spread(num, n)]
    man = []
    for (sub, cat, r), tag in picks:
        cid = f"{sub}_{Path(r['Audio_Clip']).stem}"
        wav, ogg = OUT / "raw" / f"{cid}.wav", OUT / "clips" / f"{cid}.ogg"
        if not wav.exists():
            got = subprocess.run(["curl", "-sfL", "--retry", "5", "--retry-all-errors", "--max-time", "120", "-o", str(wav),
                                  f"{B}/US-benchmark-{sub}/short/{cat}/audio/{r['Audio_Clip']}"])  # fmt: skip
            if got.returncode != 0:
                wav.unlink(missing_ok=True)
                continue
        if not ogg.exists():
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-ac", "1", "-ar", "16000", "-c:a", "libopus",
                            "-b:a", "16k", "-application", "voip", str(ogg)], check=True)  # fmt: skip
        man.append({"id": cid, "group": sub, "cat": cat, "speaker": f"{sub}:{cat}:{r['Speaker_id']}", "tag": tag,
                    "file": str(ogg.relative_to(Path(__file__).parent)), "ref": r["ground_truth"],
                    "dur": float(r["Duration_seconds"])})  # fmt: skip
    (OUT / "manifest.json").write_text(json.dumps(man, ensure_ascii=False, indent=1), encoding="utf-8")
    print(len(man), "clips,", len({m["speaker"] for m in man}), "real speakers,",
          {t: sum(m["tag"] == t for m in man) for t in ("numbers", "medical")},
          {g: sum(m["group"] == g for m in man) for g in SUBSETS},
          f"{sum(m['dur'] for m in man) / 60:.1f} min")  # fmt: skip


if __name__ == "__main__":
    main()
