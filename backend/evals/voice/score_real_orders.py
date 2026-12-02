"""Score the real-human set (real_orders/, fetch_real_orders.py) after run_real.py:
  set MAN=real_orders/manifest.json& set PREFIX=ro_& python run_real.py roman old
  python score_real_orders.py old roman
Numbers are what an order's quantities are made of: a number heard wrong is a wrong quantity. Reported per setup:
numbers heard right (any script), clips with every number right, extra numbers that were never said, and sound-WER
(consonant outlines, so Urdu/Hindi/Latin spellings of the same word count as equal) on all clips and the medical ones."""
import json, sys
from pathlib import Path

from numbers_ur import match
from run_real import ed, toks

RES = Path(__file__).parent / "results"


def wer(rows):
    return 100 * sum(ed(toks(r["text"]), toks(r["ref"])) for r in rows) / max(1, sum(len(toks(r["ref"])) for r in rows))


def report(name):
    rows = json.loads((RES / f"ro_{name}.json").read_text(encoding="utf-8"))
    print(f"== {name}: {len(rows)} real clips, {len({r['speaker'] for r in rows})} speakers")
    for g in ["ALL", "Std", "CS", "EngPk"]:
        rs = [r for r in rows if g == "ALL" or r["group"] == g]
        num = [r for r in rs if r["tag"] == "numbers"]
        n = h = x = whole = 0
        for r in num:
            a, b, c = match(r["ref"], r["text"])
            n, h, x = n + a, h + b, x + c
            whole += a > 0 and a == b and c == 0
        med = [r for r in rs if r["tag"] == "medical"]
        print(f"  {g:5} numbers right {100*h/max(1,n):5.1f}% ({h}/{n})  clips all-right {100*whole/max(1,len(num)):5.1f}%"
              f"  invented {x:3}  sound-WER {wer(rs):5.1f}" + (f"  medical sound-WER {wer(med):5.1f} ({len(med)})" if med else ""))


if __name__ == "__main__":
    for n in sys.argv[1:]:
        report(n)
