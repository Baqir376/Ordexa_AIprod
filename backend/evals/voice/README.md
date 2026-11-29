# Voice-note benchmark (Urdu, Roman Urdu, English)

How Ordexa's WhatsApp voice orders are tested, and why the production pipeline (`src/ordexa/modules/ai/voice.py`)
is built the way it is.

## Test set

34 spoken medicine orders × 3 conditions = **102 clips** (`make_dataset.py`):

| Group | Clips | Speech |
|---|---|---|
| Urdu | 14 | Urdu sentences with brand names, 4 Pakistani/Indian Urdu voices (male/female) |
| Roman Urdu / code-mixed | 10 | "Flagyl ke 20 patte aur Motilium ki 3 bottle chahiye", spoken by South-Asian English voices, plus Hindustani speakers |
| English | 10 | "Send fifty boxes of Disprin and two cartons of Surbex" |

Talking speed (−12% … +18%) and pitch vary per clip. Each clip is then degraded three ways, all encoded as WhatsApp
Opus voice notes:

- **clean**: 24 kbps Opus
- **noisy**: street noise and crowd babble at 8 dB SNR, 50 Hz hum, crackle, 16 kbps
- **harsh**: crowd at 2 dB SNR, phone band (300–3400 Hz), clipping, a wobbling voice (tremolo and vibrato), crackle, 8 kbps

Brand names come from the real 845-product catalogue (`medicine_data.xlsx`): Klaricid, Leflox, Cefspan, Novidat, and so on.

**Metric.** An item counts as correct only if both the medicine and its quantity are right. `score.py` checks the
transcript, accepting names in any script; it was validated at 100% on the reference texts with 0 false matches
across 25 brands. `run_llm.py` checks end to end: transcript → LLM → catalogue product and quantity.

## Results: speech recognition (`run_groq.py`, `run_local.py`)

| Setup | All | Urdu | Roman | English | clean | noisy | harsh |
|---|---|---|---|---|---|---|---|
| Before (Groq whisper-large-v3, generic prompt) | 60.2 | 52.6 | 63.6 | 66.7 | 77.6 | 76.1 | 26.9 |
| Groq whisper-large-v3-turbo | 61.2 | 42.3 | 74.2 | 71.9 | 80.6 | 70.1 | 32.8 |
| large-v3, language forced to Urdu | 60.2 | 52.6 | 57.6 | 73.7 | 76.1 | 70.1 | 34.3 |
| large-v3 + **catalogue prompt** | 71.1 | 53.8 | 78.8 | 86.0 | 85.1 | 79.1 | 49.3 |
| + RNNoise clean-up | 67.2 | 55.1 | – | – | 88.1 | 83.6 | 29.9 |
| + level normalisation only | 73.6 | 55.1 | – | – | 88.1 | 80.6 | 52.2 |
| + **FFT denoise + normalisation (production)** | **74.6** | **65.4** | – | – | **88.1** | **85.1** | 50.7 |
| HF `kingabzpro/whisper-large-v3-urdu` (local GPU) | 34.3 | 56.4 | – | 0* | 49.3 | 41.8 | 11.9 |
| HF `kingabzpro/whisper-large-v3-turbo-urdu` | 22.9 | 42.3 | 19.7 | 0* | 35.8 | 25.4 | 7.5 |
| HF `cheetos18/whisper-small-roman-urdu` | 39.8 | 37.2 | 42.4 | 40.4 | 61.2 | 44.8 | 13.4 |
| HF `kingabzpro/wav2vec2-large-xls-r-300m-Urdu` | 10.9 | 23.1 | 6.1 | 0* | 17.9 | 14.9 | 0.0 |
| HF `openai/whisper-large-v3-turbo` (local) | 62.2 | 50.0 | – | – | 80.6 | 73.1 | 32.8 |

\* The Urdu fine-tunes write English numbers and brand names in Urdu letters, or drop them. They were trained on
read Common Voice sentences, not mixed-language medicine orders, so none of them is used.

Without help, Whisper's language detection on Urdu is unreliable: 34 of 102 transcripts came back in **Hindi
script**, and some in Slovenian, Hebrew, Persian or Tagalog, or translated into English.

## Results: end to end, LLM reading the order (`run_llm.py`, gpt-oss-20b)

| Input to the order reader | Items correct | Whole order correct |
|---|---|---|
| Before: transcript only | 28.9 | 9.8 |
| Catalogue-prompt transcript only | 39.3 | 22.5 |
| Catalogue-prompt transcript + **sound-alike product hints** | **64.7** | **53.9** |
| Two hearings (auto + Urdu) + hints | 41.9 vs 46.5 single (same 22 clips) | worse |

The sound-alike hints (`phonetic.py`) find catalogue products that sound like any heard word in Urdu, Hindi or
Latin letters, e.g. رائزیک / Raizet → RISEK. They more than double end-to-end accuracy. Showing the reader two hearings
every time confused it on noisy notes, so production re-hears only when the language is wrong.

## Real speech and real noise (`fetch_real.py`, `make_realnoise.py`, `make_nospeech.py`, `run_real.py`)

The synthetic set above was checked against real recordings from the internet:

- **Real Pakistani speech**: 199 clips, 79 speakers, from the open UrduSpeech benchmark (ASLP-lab, CC-BY-4.0,
  hand-checked transcripts): standard Urdu, Urdu-English code-switched and Pakistani English, taken from roadside
  interviews, films, dramas, comedy shows, news and YouTube. It is everyday talk, not orders, so it tests the
  recogniser and clean-up and does not reward the product prompt. The metric is sound-WER: word error rate on
  consonant outlines, so Urdu, Hindi or Latin letters for the same words count as equal.
- **Real recorded noise**: the 34 orders mixed with Microsoft MS-SNSD recordings (babble, cafe, restaurant, traffic, bus,
  metro, station, square, car, air conditioner, neighbours talking, doors) at 3–8 dB SNR, as 16 kbps WhatsApp Opus.
- **Nobody talking**: 22 notes of only background noise or near-silence.

| Real street noise (34 orders) | Transcript items | Urdu | End to end, gpt-oss-120b |
|---|---|---|---|
| Before (generic prompt, no clean-up) | 68.7 | 57.7 | 35.8 (orders 17.6) |
| Catalogue prompt, no clean-up | 76.1 | 57.7 | |
| + first FFT clean-up (nr 14, 7.6 kHz low-pass) | 77.6 | 65.4 | 79.1 |
| + gentle clean-up (nr 8, no low-pass) | 79.1 | 69.2 | |
| + **Roman-Urdu example in the prompt (production)** | **80.6** | **73.1** | **80.6 (orders 70.6)** |
| Volume levelling only | 74.6 | 57.7 | |

| Real Pakistani speech (199 clips), sound-WER | All | Urdu | Code-switched | Pakistani English |
|---|---|---|---|---|
| Before | 32.6 | 36.5 | 34.4 | 15.2 |
| First FFT clean-up + catalogue prompt | 34.2 | 36.2 | 39.1 | 12.8 |
| Gentle clean-up + catalogue prompt | 33.8 | 33.5 | 39.2 | 15.2 |
| Gentle + Roman-Urdu example (code-switched only) | | | 38.7 | |

The product-name prompt costs a few points on chat that has no products in it. That is the expected trade: on orders it
adds about 11 points. On the 102-clip set the shipped transcripts score 76.1 (was 74.6), and end to end 70.6
(gpt-oss-20b). Urdu varies ±6 points between identical runs of the 20b reader.

**What real data found, and the fixes:**

1. *Silence makes up text.* On the 22 empty notes the old setup wrote "Thank you for watching", "ご視聴ありがとうございました",
   Norwegian sentences, and once its own prompt read back ("box, dabba, patta, strip, carton, botal"). Production now
   drops known Whisper silence phrases ("موسیقی", subtitle credits, thanks), the prompt read back, and Whisper's own
   no-speech signal. The order gets a "No speech was heard" warning and no items. With the production prompt, 19 of 22
   empty notes were dropped. The other 3 were people talking in the background or one word, with no product, and no
   real order was dropped.
2. *Sound-alike matcher.* "ڈائی کلو ران" was not joined into Dicloran (three-word names are now tried). "Brufen Syrah"
   made Bronkeez (a word heard exactly as a product is not half of a split name, and "syrah" is a filler). "ران"
   matched URIN (short names need a near-exact match). x and ks were compared as different letters (ریجکس vs Rigix).
   Hint recall went from 84.3 to 86.2% and right-brand-first from 75.7 to 78.7% (`hint_eval.py`).
3. *Code-switched speech is sometimes translated.* On 5 of 80 real code-switched clips Whisper returned an English
   translation ("فون نمبر دو" became "give me the phone number"). The prompt does not change it (all prompts translated
   the same 5), and a second hearing in Urdu cannot tell translation from genuine English, because Whisper translates
   English into Urdu too (`translation_check.py`). This is not fixed. Staff see the clarity badge and can play the note.

## Production pipeline (what these numbers led to)

1. ffmpeg clean-up: `highpass=80 Hz, afftdn nr=8, dynaudnorm`, mono 16 kHz FLAC.
2. Groq `whisper-large-v3` with a prompt that opens with a Roman-Urdu order in this shop's own two top brands, then
   lists its brands, best sellers first.
3. Hindi-script output is converted into Latin letters. A wrong language (not Urdu, English or Hindi) is heard again
   with Urdu forced.
4. The order reader gets the transcript plus the sound-alike products. Its corrected spelling is accepted only if
   the heard word sounds like it (`phonetic.alike`).
5. Several close look-alikes (Rizet → Risek / Rovista) are never guessed: staff or the shop pick one.
6. Clarity from Whisper confidence: a hard-to-hear note gets a warning. Staff can play the note, **Fix what was
   said**, or press **Listen again**.
7. Silence and background-only notes are recognised and never become an order.

Hint recall on the final transcripts is 83%, with 5.5 suggestions per note (`cand_eval.py final`).

## Run it

```
python -m venv .venv && .venv\Scripts\pip install edge-tts numpy soundfile openpyxl
.venv\Scripts\python make_dataset.py                # needs ffmpeg on PATH; writes clips/ and manifest.json
.venv\Scripts\python run_groq.py g_v3_prod g_v3_cat_fft   # uses GROQ_API_KEY from backend/.env (free tier, ~4 s/clip)
.venv\Scripts\python score.py results\*.json
.venv\Scripts\python run_llm.py prod_plain cat_hints && .venv\Scripts\python run_llm.py report
# local Hugging Face models (GPU): pip install torch --index-url https://download.pytorch.org/whl/cu124 transformers accelerate
.venv\Scripts\python run_local.py hf_v3_urdu
# one live order through the running app (qa-lab test business only, never a real shop's number)
.venv\Scripts\python live_test.py U01_noisy
```

```
# real speech, real noise, nobody talking
.venv\Scripts\python fetch_real.py && .venv\Scripts\python make_realnoise.py && .venv\Scripts\python make_nospeech.py
.venv\Scripts\python run_real.py old roman && .venv\Scripts\python run_real.py report old roman
set MAN=realnoise_manifest.json& set PREFIX=street_& .venv\Scripts\python run_real.py old roman
.venv\Scripts\python hint_eval.py ..\..\src\ordexa\modulesi\phonetic.py resultsinal.json results\street_prod.json
```

Limits: the orders themselves are still spoken by synthetic voices (no public recordings of Pakistani medicine orders
exist). Real speech and real noise were tested separately. Add real shop voice notes, with what was actually ordered,
to `manifest.json` to measure them.
