# Ordexa laptop edition (judges and trials)

One Windows installer that runs all of Ordexa on one laptop: no internet server, no Docker, no setup.

The installer contains everything needed:
- the desktop app;
- a private PostgreSQL 17 database;
- the Ordexa server, with Python bundled;
- ffmpeg, for cleaning voice notes.

When the app opens it starts the database and the server on this PC. When the app closes, both stop. Only this PC can
reach them: they listen on `127.0.0.1`, server on port 47800 and database on port 54329.

## For judges
1. Run `OrdexaERP-Laptop-Setup-<version>.exe`. Windows may warn about an unsigned app: choose **More info → Run anyway**.
2. Open **Ordexa ERP Laptop**. The first start takes up to a minute while it builds the demo business, which includes
   the 852-medicine catalogue and shops 101–105. Later starts take a few seconds.
3. On **Activate this PC**, everything is already filled in (business `demo`, user `admin`, password
   `judge-demo-2026`). Press **Activate**.
4. Then follow the judge guide: **WhatsApp sign-ups → Test chat (simulator)** runs the real WhatsApp bot and AI.

Requirements:
- Windows 10 or 11, 64-bit;
- about 700 MB of disk space;
- internet only for the AI (Groq), which reads orders.

## AI key
Ordexa reads orders with Groq's free AI. Without a key:
- **Typed orders:** still work, read by the built-in rule parser.
- **Photo orders and voice notes:** wait on the order screen for staff.

There are two ways to give the laptop edition a key:
- **Built into the installer:** pass `--groq-key-file` when building (see below). Use a separate free key made only for
  this build: anyone who has the installer can read it. Share that installer privately (e.g. a Drive link to the judges),
  not on a public release, and delete the key after judging.
- **Added later on the laptop:** put a line `GROQ_API_KEY=...` in `%APPDATA%\Ordexa ERP Laptop\local-server\ai.env`, then
  restart the app.

## Building the installer
```bash
cd desktop
npm install
python local-server/build_kit.py --products ../medicine_data.xlsx [--groq-key-file C:\path\judge-ai.env]
```
The output is `desktop/dist-laptop/OrdexaERP-Laptop-Setup-<version>.exe`, about 220 MB.
- **First build:** downloads PostgreSQL, embeddable Python and ffmpeg into `desktop/local-server/kit/downloads`. Later
  builds reuse them.
- **Backend:** each build includes the current backend code.
- **Without `--products`:** the demo business has only the 7 sample medicines.

**Test it:** install it, then run
```bash
node tests/smoke/laptop-smoke.mjs "<install dir>\Ordexa ERP Laptop.exe" <empty data dir> <screenshot dir>
```
The test starts the installed app and activates the pre-filled demo. It then makes a bill and checks that the server
and database stop when the app closes.

## Where things are on the laptop
| What | Where |
|---|---|
| Program | `%LOCALAPPDATA%\Programs\Ordexa ERP Laptop` (or the folder chosen in the installer) |
| Database, server log, AI key | `%APPDATA%\Ordexa ERP Laptop\local-server` (`pgdata`, `server.log`, `postgres.log`, `ai.env`) |
| Start again from a clean demo | Close the app and delete `%APPDATA%\Ordexa ERP Laptop`. The next start rebuilds the demo |

## Limits
- **WhatsApp:** live WhatsApp messages cannot reach a laptop, so use the simulator. It runs the same bot, AI and
  replies. For real WhatsApp on a laptop, see `scripts/start-tunnel.ps1` and [WHATSAPP_TESTING.md](WHATSAPP_TESTING.md).
- **One laptop only:** other PCs cannot connect to this server. For several PCs, use the normal server setup in
  [DEPLOY.md](DEPLOY.md).
