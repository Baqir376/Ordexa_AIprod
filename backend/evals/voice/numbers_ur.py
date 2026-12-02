"""The numbers said in a sentence, however they are written: Urdu words (پچیس), Roman Urdu (pachees), English
(twenty five), Hindi words or digits in any script. Compounds are joined ("ایک سو" = 100, "do hazaar" = 2000,
"twenty five" = 25), so a reference and a transcript can be compared as lists of values."""

import re

UR = {
    "ایک": 1, "دو": 2, "تین": 3, "چار": 4, "پانچ": 5, "چھ": 6, "چھے": 6, "سات": 7, "آٹھ": 8, "نو": 9, "دس": 10,
    "گیارہ": 11, "بارہ": 12, "تیرہ": 13, "چودہ": 14, "پندرہ": 15, "سولہ": 16, "سترہ": 17, "اٹھارہ": 18, "انیس": 19,
    "بیس": 20, "اکیس": 21, "بائیس": 22, "تئیس": 23, "چوبیس": 24, "پچیس": 25, "چھبیس": 26, "ستائیس": 27,
    "اٹھائیس": 28, "انتیس": 29, "تیس": 30, "پینتیس": 35, "چالیس": 40, "پینتالیس": 45, "پچاس": 50, "پچپن": 55,
    "ساٹھ": 60, "پینسٹھ": 65, "ستر": 70, "پچھتر": 75, "اسی": 80, "اسّی": 80, "نوے": 90, "سو": 100, "ہزار": 1000,
    "لاکھ": 100000, "کروڑ": 10000000, "ڈیڑھ": 1.5, "ڈھائی": 2.5, "آدھا": 0.5, "آدھی": 0.5,
}  # fmt: skip
LATIN = {
    "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10,
    "eleven": 11, "twelve": 12, "thirteen": 13, "fourteen": 14, "fifteen": 15, "sixteen": 16, "seventeen": 17,
    "eighteen": 18, "nineteen": 19, "twenty": 20, "thirty": 30, "forty": 40, "fifty": 50, "sixty": 60, "seventy": 70,
    "eighty": 80, "ninety": 90, "hundred": 100, "thousand": 1000, "million": 1000000, "half": 0.5,
    "aik": 1, "ek": 1, "teen": 3, "char": 4, "chaar": 4, "panch": 5, "paanch": 5, "chhe": 6, "chay": 6, "saat": 7,
    "aath": 8, "nau": 9, "das": 10, "gyarah": 11, "gyara": 11, "barah": 12, "bara": 12, "terah": 13, "chaudah": 14,
    "pandrah": 15, "solah": 16, "satrah": 17, "atharah": 18, "unnees": 19, "bees": 20, "pachees": 25, "pachis": 25,
    "tees": 30, "chalees": 40, "chalis": 40, "pachas": 50, "pachaas": 50, "sattar": 70, "assi": 80,
    "nabbay": 90, "nabbe": 90, "sau": 100, "hazar": 1000, "hazaar": 1000, "lakh": 100000, "crore": 10000000,
    "karor": 10000000, "dedh": 1.5, "dhai": 2.5, "adha": 0.5, "aadha": 0.5,
    "do": 2,
    "tin": 3, "sevan": 7, "thri": 3, "faiv": 5, "siks": 6, "nain": 9, "bis": 20,  # Hindi letters read back in Latin
    # English numbers written in Urdu letters (code-switched speech)
    "ٹو": 2, "تھری": 3, "ٹری": 3, "فور": 4, "فائیو": 5, "سکس": 6, "سیون": 7, "ایٹ": 8, "نائن": 9, "ٹین": 10,
    "سیونٹین": 17,
}  # fmt: skip
HI = {
    "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10,
    "बीस": 20, "पच्चीस": 25, "तीस": 30, "चालीस": 40, "पचास": 50, "सौ": 100, "हज़ार": 1000, "हजार": 1000, "लाख": 100000,
}  # fmt: skip
DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩०१२३४५६७८९", "012345678901234567890123456789")
SCALES = {100, 1000, 100000, 1000000, 10000000}


def _word(tok: str) -> float | None:
    if re.fullmatch(r"\d+(?:\.\d+)?", tok):
        return float(tok)
    for table in (UR, HI, LATIN):
        if tok in table:
            return float(table[tok])
    return None


def values(text: str) -> list[float]:
    t = (text or "").translate(DIGITS).lower().replace(",", "")
    toks = re.findall(r"\d+(?:\.\d+)?|[^\s\d,.!?;:'\"()\[\]،۔؟\-]+", t)  # words incl. vowel marks (दो)
    out: list[float] = []
    prev_num = False
    for tok in toks:
        v = _word(tok)
        if v is None:
            prev_num = False
            continue
        if prev_num and out:
            last = out[-1]
            if v in SCALES and last < v:
                out[-1] = last * v  # "ایک سو", "do hazaar", "5 lakh"
                continue
            if last >= 20 and last % 10 == 0 and 0 < v < 10 and last < 100:
                out[-1] = last + v  # "twenty five"
                continue
            if last in SCALES or (last >= 100 and last % 100 == 0 and v < 100):
                out[-1] = last + v  # "ek sau bees" = 120
                continue
        out.append(v)
        prev_num = True
    return out


def match(ref: str, hyp: str) -> tuple[int, int, int]:
    """(numbers in the reference, of them heard right, extra numbers in the transcript that were not said)."""
    r, h = values(ref), values(hyp)
    left = list(h)
    hit = 0
    for v in r:
        if v in left:
            left.remove(v)
            hit += 1
    return len(r), hit, len(left)


if __name__ == "__main__":
    for s in ["ایک سو بیس روپے", "do hazaar aur paanch", "twenty five tablets", "۲۵ ڈبے", "मुझे दो दे दो", "nau baje"]:
        print(s, values(s))
