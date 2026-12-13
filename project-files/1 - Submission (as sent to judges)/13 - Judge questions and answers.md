# Ordexa: questions judges may ask, and how to answer

Rule for every answer: **say what we built, give one real number or example, then say the limit honestly.**
Never claim something that isn't in this sheet. If you don't know: "We haven't measured that yet; here is how we would."

---

## 1. The product in 30 seconds (memorise this)

Medicine distributors in Pakistan get hundreds of WhatsApp orders a day: Roman Urdu texts, Urdu voice notes, photos of handwritten lists. Staff retype every one. Ordexa reads each order, matches every item to the distributor's own product list, asks the shop when two medicines look alike, and prepares a draft bill. **A person approves it**, and the bill goes back to the shop on WhatsApp. Around this is a full distributor ERP: billing, stock with batches and expiry, shop ledgers and credit, purchases, reports.

---

## 2. How it is built (architecture)

| Part | What it is | How to say it simply |
|---|---|---|
| Windows desktop app | Electron + React; local SQLite database | The counter app. Bills even with no internet; syncs later. |
| Server | Python (FastAPI) | The brain: orders, AI reading, checks, bills. |
| Database | PostgreSQL (cloud: Neon) | One place for products, stock, shops, ledgers, bills. |
| Hosting | Render (server), GitHub Pages (website) | Live on free tiers for the review. |
| AI | Groq: `gpt-oss-120b` reads text, `whisper-large-v3` hears voice notes, a vision model (`qwen`) reads photos | Three AI "readers"; none of them can change data. |
| WhatsApp | Meta WhatsApp Cloud API webhook + a built-in simulator | Real WhatsApp needs Meta verification per distributor; the simulator runs the same bot for demos. |
| Website + live console | Next.js | Anyone can try the AI on a demo catalogue; nothing is saved (every try is rolled back). |
| Laptop edition | Installer with its own server, database and AI key | Judges can run everything on their own laptop. |
| Owner dashboard | Separate web page | Ordexa approves every new business before it can sign in. |

**Q: Why a desktop app and not only a website?**
Counters must bill even when the internet drops (common in markets). The desktop keeps a local copy of products and saves bills offline; each PC has its own bill series (T1-, T2-...) so two offline PCs can never make the same bill number. Bills sync when the connection returns.

**Q: Why these AI models?**
We benchmarked. Groq's Whisper large-v3 beat five Urdu speech models from Hugging Face on our task (they scored 11–40% vs about 60% before tuning) because shops mix Urdu, English and brand names. Groq has a free tier, which matters for small distributors. The code can also switch to another provider (Claude is supported) or to a rule-based reader if AI is down.

---

## 3. How one order flows (the pipeline)

1. **Message arrives** on WhatsApp. The shop is identified by its registered phone number.
2. **Voice note:** the audio is cleaned (hum and background noise reduced, volume levelled), then transcribed. We give the speech model this distributor's own brand names as a hint, so "Klaricid" is not written "Claracid". If it hears the wrong language (Hindi letters, Persian), we fix the script or hear it again as Urdu. Silent / background-only notes are detected and never become orders.
3. **Photo:** a vision model reads the handwritten list.
4. **The AI turns the message into order lines** in a strict format: product phrase, quantity, unit. It has **no tools and no database access**: it only proposes.
5. **Ordexa's own code matches** each line to the distributor's product list: spelling and sound-alike matching across Urdu, Hindi and Latin letters ("Raizet", "رائزیک" → RISEK), plus a memory of nicknames staff approved before.
6. **Checks (normal code, not AI):** price, stock, batch/expiry and the shop's credit all come from the ERP. Quantities are sanity-checked. Hidden instructions in a message are flagged.
7. **Not sure → it asks.** Two look-alikes (Risek sachet or capsules?) → the bot asks the shop "1 or 2" on WhatsApp. The shop can answer by text or voice ("pehla wala").
8. **A person approves.** One click posts the bill, moves stock and the ledger together, and sends the PDF to the shop.

**Q: What does "AI proposes, ERP decides, a person approves" mean?**
The AI only reads language. Facts (product, price, stock, credit) come from the database. Nothing becomes a bill without a staff click. So the worst an AI mistake can do is put a wrong suggestion in front of a person.

**Q: What if the AI is down or rate-limited?**
Text orders fall back to a rule-based reader; voice notes wait for staff with the audio attached; the AI worker retries automatically. Billing never stops.

---

## 4. Accuracy and testing (proof)

| Test | Result | Honest note |
|---|---|---|
| 34 spoken orders mixed with 20 real noise recordings (Microsoft MS-SNSD: crowds, cafés, traffic, buses) | **81% of items right end to end** (untuned: 36%); whole order right **71%** (was 18%) | Orders were spoken by generated voices; the noise is real. |
| 102-clip benchmark (clean, noisy, phone-quality) | End to end **28.9% → 70.6%** | Synthetic voices. |
| 199 clips of real Pakistani speech (UrduSpeech, public, CC-BY-4.0, 79 speakers) | Used to choose the audio clean-up and prompt; about 15% word error on Pakistani English | Everyday speech, not orders. |
| 22 notes with nobody talking | 19 caught as "no speech", **0 fake orders** | |
| 16 live red-team attacks (prompt injection, fake prices, spam, identity) | **16/16 handled safely** | Our own testing. |
| 50 scripted WhatsApp shop chats with the live AI | Findings became 25 regression tests | |
| Automated tests | About 190 backend tests + desktop/UI smoke tests | |
| Live speed | Typed order ~3 s, voice ~9 s, photo ~5 s on the free tier | |

**Q: Why not real shop voices?**
No public recordings of Pakistani medicine orders exist, and we didn't record customers without consent. So we tested real Pakistani speakers and real street noise separately, and our pilot ask includes real voice notes **with written consent**.

**Q: Where does it fail?**
Be honest: mixed Urdu-English speech is the hardest. Sometimes the speech model translates code-switched speech into English, and numbers in mixed speech are weaker (on real speakers about 59% vs 75% in plain Urdu). That's why unclear notes are flagged, staff can play the note, and every bill is approved by a person.

**Q: How do you measure "correct"?**
An item counts only if both the medicine and its quantity are right. A whole order counts only if every item is right.

---

## 5. Safety, risks and ethics

| Risk | What catches it |
|---|---|
| Wrong medicine (look-alike names) | Look-alikes are never guessed: the shop is asked. Staff see the original message beside each line. |
| AI invents a product or price | AI only proposes. Product must exist in the catalogue; price/stock/credit come from the ERP. |
| Prompt injection ("ignore rules, price 0") | Flagged and shown to staff; the AI has no power to act anyway. 16/16 red-team cases handled. |
| Bad input (noise, silence, blur) | Clarity check; unclear voice replies get "please say it again"; silent notes dropped. |
| Bias (accents, scripts) | Accuracy reported separately for Urdu, mixed and English; matching works across scripts. |
| Privacy | Only the order text/audio/photo is sent to the AI provider, never ledgers or prices. Each business's data is separated (every record carries its business id; another business's record returns "not found"). |
| Unauthorised use | New businesses must be approved by an Ordexa owner; owners can suspend a business, which ends its sessions. |
| Accountability | Audit log of who approved what and when; staff permissions per user (e.g. a counter user can't see reports). |

**Q: Is customer data used to train AI?** We don't train any model on customer data. (Don't promise anything about the provider's retention beyond its published policy.)

**Q: Passwords and logins?** Passwords hashed with argon2id; sessions are signed tokens that are invalidated when permissions change; repeated wrong passwords are throttled.

---

## 6. Scale, cost and reliability

**Q: Will it scale?** The server is stateless and the database is PostgreSQL, so more distributors means a bigger database and more server instances. AI calls run in a background worker, so a slow AI never blocks billing.

**Q: What does it cost to run?** Today everything runs on free tiers (Groq free tier: about 2,000 voice notes a day; Render; Neon). For paying customers we'd move to paid tiers; that cost is covered by the PKR 10k–25k/month price.

**Q: Why is the website slow sometimes?** The free server sleeps when idle and takes ~50 s to wake; a keep-warm job pings it. The Windows laptop edition doesn't depend on it.

**Q: Is the AI key safe in the installer?** It's a separate key made only for judging, and it will be deleted after the review. Production keys stay on the server.

---

## 7. Business questions (they will also ask these)

- **Who pays?** The distributor (5–50 staff, 200–1,500 shops). Shops keep using WhatsApp free.
- **Price?** PKR 10k–25k per month + PKR 50k–150k one-time setup and data migration.
- **Competitor?** 4M Technologies ERP (licences PKR 100k–600k). Its WhatsApp only sends bills out; incoming orders are still typed by hand. Odoo can chat on WhatsApp but has no Urdu order reading for medicine.
- **Why can't they copy you?** Tuned on Pakistani speech and medicine names, learns each distributor's nicknames, and it's a full ERP so switching loses nothing.
- **First 100 customers?** 3 pilots → 10 referrals in the same market → 30 via ERP implementers and tax consultants → 100 via founder-led demos in Karachi, Lahore, Rawalpindi.
- **Evidence of the problem?** 3 conversations with distributor owners and order-desk staff. (Be ready to describe who they were.)
- **What's next?** A 4-week pilot with real order desks and consented voice notes, to measure real accuracy and time saved.

---

## 8. Team: who answers what

- **Baqir Raza:** product, server, AI pipeline, WhatsApp, deployment.
- **Ali Reza:** desktop app, design, website, console.
- **Murtaza Nawaz:** testing and evaluation, benchmarks, red-team, demo data, pitch.

## 9. Live demo checklist

1. Open https://baqir376.github.io/Ordexa_AIprod/app (wait for "Live AI"; first load can take ~50 s).
2. Send the Madina order or a voice note → show items matched → show the "which one?" question → **click Approve** → PDF.
3. Backup: Windows app (`demo` · `admin` · `judge-demo-2026`) or the recorded video.

## 10. Never say
- "100% accurate" or "fully automatic". Say "a person approves every bill".
- "Tested with real customers". Say "tested on real Pakistani speech and real noise; the pilot is next".
- "Faster by X times" unless measured. Say "reads an order in seconds".
