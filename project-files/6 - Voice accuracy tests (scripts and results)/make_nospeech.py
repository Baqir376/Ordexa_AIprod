"""Voice notes with nobody talking (real background noise only, or near-silence): the pipeline must not invent an
order from the catalogue prompt. Writes nospeech_manifest.json."""
import json
from pathlib import Path

import numpy as np

from make_dataset import CLIPS, SR, encode, load

ROOT = Path(__file__).parent
rng = np.random.default_rng(5)
man = []
for i, nf in enumerate(sorted((ROOT / "realnoise").glob("*.wav"))):
    n = load(nf).astype(np.float64)[: int(rng.uniform(3, 8) * SR)]
    n *= rng.uniform(0.05, 0.4) / (np.max(np.abs(n)) + 1e-9)
    out = CLIPS / f"N{i:02d}_nospeech.ogg"
    encode(n, out, 16)
    man.append({"id": f"N{i:02d}_nospeech", "group": "none", "cond": nf.stem, "items": [], "file": f"clips/N{i:02d}_nospeech.ogg"})
for i, amp in enumerate([0.0005, 0.003]):  # phone in pocket / near silence
    out = CLIPS / f"S{i}_nospeech.ogg"
    encode(amp * np.random.default_rng(i).standard_normal(5 * SR), out, 16)
    man.append({"id": f"S{i}_nospeech", "group": "none", "cond": "silence", "items": [], "file": f"clips/S{i}_nospeech.ogg"})
(ROOT / "nospeech_manifest.json").write_text(json.dumps(man, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(man))
