"""The 34 spoken medicine orders mixed with REAL recorded background noise (Microsoft MS-SNSD: babble, cafe,
traffic, bus, station, AC, neighbours talking, doors) at 3-8 dB SNR, as 16 kbps WhatsApp Opus. Writes
realnoise_manifest.json (same format as manifest.json, cond = "street")."""
import json
from pathlib import Path

import numpy as np

from make_dataset import CLIPS, ITEMS, RAW, SR, encode, load, mix

ROOT = Path(__file__).parent
NOISE = ["noise_test/" + n for n in ("Babble_1 Babble_3 Babble_4 Babble_5 AirConditioner_3 AirConditioner_8 Neighbor_1 "
         "Neighbor_3 ShuttingDoor_4 AirportAnnouncements_1 VacuumCleaner_1").split()] + [
         "noise_train/" + n for n in "Traffic_1 Cafe_1 CafeTeria_1 Restaurant_1 Square_1 Station_1 Bus_1 Metro_1 Car_1".split()]
(ROOT / "realnoise").mkdir(exist_ok=True)
for n in NOISE:
    dest = ROOT / "realnoise" / (n.split("/")[1] + ".wav")
    if not dest.exists():
        import subprocess
        subprocess.run(["curl", "-sfL", "--retry", "3", "-o", str(dest),
                        f"https://raw.githubusercontent.com/microsoft/MS-SNSD/master/{n}.wav"], check=True)
noises = sorted((ROOT / "realnoise").glob("*.wav"))
rng = np.random.default_rng(23)
man = []
for cid, group, _, text, items in ITEMS:
    s = load(RAW / f"{cid}.mp3").astype(np.float64)
    s = np.concatenate([np.zeros(int(0.6 * SR)), s, np.zeros(int(0.6 * SR))])
    s *= 0.5 / (np.max(np.abs(s)) + 1e-9)
    nf = noises[rng.integers(len(noises))]
    n = load(nf).astype(np.float64)
    start = rng.integers(max(1, len(n) - len(s)))
    n = np.resize(n[start:], s.shape)
    snr = float(rng.uniform(3, 8))
    out = CLIPS / f"{cid}_street.ogg"
    encode(mix(s, n, snr), out, 16)
    man.append({"id": f"{cid}_street", "utt": cid, "group": group, "cond": "street", "text": text, "items": items,
                "file": f"clips/{cid}_street.ogg", "noise": nf.stem, "snr": round(snr, 1)})
(ROOT / "realnoise_manifest.json").write_text(json.dumps(man, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(man), "clips")
