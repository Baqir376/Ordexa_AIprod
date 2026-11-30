"""Builds the Ordexa laptop edition: one Windows installer with its own PostgreSQL, Python server and ffmpeg, so a judge
or a trial customer can run everything on their own laptop with no internet server and no Docker.

    cd desktop
    python local-server/build_kit.py --products ../medicine_data.xlsx [--groq-key-file path\\to\\ai.env]

Output: desktop/dist-laptop/OrdexaERP-Laptop-Setup-<version>.exe

--groq-key-file: a file with one line GROQ_API_KEY=... . The key is copied INTO the installer, so anyone who has the
installer can read it. Use a separate free key made only for this build, never your production key, and share the
installer privately. Without a key, typed orders are read by the built-in rule parser and photos / voice notes wait
for staff; a key can also be added later in <app data>\\local-server\\ai.env.

Needs Python 3.12 (py -3.12) and Node; downloads (cached in local-server/kit/downloads):
PostgreSQL 17 binaries (EDB), the Python 3.12 embeddable package, ffmpeg essentials (gyan.dev).
"""
from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import urllib.request
import zipfile
from pathlib import Path

DESKTOP = Path(__file__).resolve().parents[1]
BACKEND = DESKTOP.parent / "backend"
KIT = DESKTOP / "local-server" / "kit"
DL = KIT / "downloads"
SERVER = KIT / "server"

PG_URL = "https://get.enterprisedb.com/postgresql/postgresql-17.12-1-windows-x64-binaries.zip"
PY_URL = "https://www.python.org/ftp/python/3.12.10/python-3.12.10-embed-amd64.zip"
FF_URL = "https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip"
REQUIREMENTS = [  # same versions as the server image; keep in step with backend/pyproject.toml
    "fastapi==0.165.0", "uvicorn[standard]==0.55.0", "sqlalchemy==2.1.9", "psycopg[binary]==3.3.9", "alembic==1.20.1",
    "pydantic==2.14.4", "pydantic-settings==2.16.3", "pyjwt>=2.10", "argon2-cffi>=23.1", "anthropic==2.14.0",
    "cryptography>=43", "fpdf2>=2.8", "openpyxl>=3.1",
]
PG_KEEP_BIN = {"initdb.exe", "pg_ctl.exe", "postgres.exe", "psql.exe", "pg_dump.exe", "pg_restore.exe", "pg_isready.exe"}
VC_RUNTIME = ["vcruntime140.dll", "vcruntime140_1.dll", "msvcp140.dll", "msvcp140_1.dll"]


def fetch(url: str, name: str) -> Path:
    DL.mkdir(parents=True, exist_ok=True)
    out = DL / name
    if not out.exists():
        print("downloading", url)
        tmp = out.with_suffix(".part")
        with urllib.request.urlopen(url) as r, open(tmp, "wb") as f:
            shutil.copyfileobj(r, f)
        tmp.rename(out)
    return out


def stage_postgres() -> None:
    dest = SERVER / "pgsql"
    if (dest / "bin" / "postgres.exe").exists():
        return
    with zipfile.ZipFile(fetch(PG_URL, "postgresql.zip")) as z:
        for m in z.infolist():
            parts = m.filename.split("/")
            if len(parts) < 3 or m.is_dir() or parts[1] not in {"bin", "lib", "share"}:
                continue
            if parts[1] == "bin" and not (parts[2] in PG_KEEP_BIN or parts[2].endswith(".dll")) or parts[2].startswith("wx"):
                continue
            if parts[1] == "lib" and (m.filename.endswith(".lib") or parts[2] == "pgxs"):
                continue
            if parts[1] == "share" and parts[2] in {"locale", "doc"}:
                continue
            target = dest / "/".join(parts[1:])
            target.parent.mkdir(parents=True, exist_ok=True)
            with z.open(m) as src, open(target, "wb") as f:
                shutil.copyfileobj(src, f)
    # PostgreSQL is built with Visual C++; ship the runtime next to it so a fresh Windows needs nothing installed.
    for dll in VC_RUNTIME:
        src = Path(os.environ.get("SystemRoot", r"C:\Windows")) / "System32" / dll
        if src.exists():
            shutil.copy2(src, dest / "bin" / dll)


def stage_python() -> None:
    py = SERVER / "python"
    if not (py / "python.exe").exists():
        with zipfile.ZipFile(fetch(PY_URL, "python-embed.zip")) as z:
            z.extractall(py)
        # site-packages on the path, plus `import site`
        (py / "python312._pth").write_text("python312.zip\n.\nLib\\site-packages\napp\nimport site\n", encoding="utf-8")
    sp = py / "Lib" / "site-packages"
    pip = ["py", "-3.12", "-m", "pip", "install", "-q", "--disable-pip-version-check", "--upgrade", "--target", str(sp)]
    if not (sp / "fastapi").exists():
        subprocess.run([*pip, "--platform", "win_amd64", "--python-version", "3.12", "--only-binary=:all:", *REQUIREMENTS],
                       check=True)
    # the Ordexa backend itself: always refreshed so the kit carries the current code
    shutil.rmtree(sp / "ordexa", ignore_errors=True)
    subprocess.run([*pip, "--no-deps", str(BACKEND)], check=True)


def stage_ffmpeg() -> None:
    exe = SERVER / "ffmpeg" / "ffmpeg.exe"
    if exe.exists():
        return
    exe.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(fetch(FF_URL, "ffmpeg.zip")) as z:
        name = next(n for n in z.namelist() if n.endswith("/bin/ffmpeg.exe"))
        with z.open(name) as src, open(exe, "wb") as f:
            shutil.copyfileobj(src, f)


def stage_app(products: Path | None, key_file: Path | None) -> None:
    app = SERVER / "app"
    shutil.rmtree(app, ignore_errors=True)
    (app / "demo").mkdir(parents=True)
    shutil.copy2(BACKEND / "alembic.ini", app)
    shutil.copytree(BACKEND / "migrations", app / "migrations", ignore=shutil.ignore_patterns("__pycache__"))
    shutil.copy2(DESKTOP / "local-server" / "run_local.py", app)
    if products:
        shutil.copy2(products, app / "demo" / "products.xlsx")
    if key_file:
        lines = [ln for ln in key_file.read_text(encoding="utf-8").splitlines() if ln.startswith("GROQ_API_KEY=")]
        if not lines:
            raise SystemExit(f"{key_file} has no GROQ_API_KEY= line")
        (app / "ai.env").write_text(lines[0] + "\n", encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--products", type=Path, help="product list (.xlsx) for the demo business's catalogue")
    ap.add_argument("--groq-key-file", type=Path, help="file with GROQ_API_KEY=... (copied into the installer)")
    ap.add_argument("--stage-only", action="store_true", help="prepare local-server/kit/server, skip the installer")
    args = ap.parse_args()

    stage_postgres()
    stage_python()
    stage_ffmpeg()
    stage_app(args.products, args.groq_key_file)
    print("server kit ready:", SERVER)
    if args.stage_only:
        return
    env = {**os.environ, "VITE_ORDEXA_SERVER_URL": "http://127.0.0.1:47800", "VITE_ORDEXA_BUSINESS_CODE": "demo",
           "VITE_ORDEXA_DEMO_PASSWORD": "judge-demo-2026"}
    npx = "npx.cmd" if os.name == "nt" else "npx"
    subprocess.run([npx, "electron-vite", "build"], cwd=DESKTOP, env=env, check=True)
    config = "local-server/electron-builder.laptop.json"
    subprocess.run([npx, "electron-builder", "--win", "--publish", "never", "--config", config], cwd=DESKTOP, env=env, check=True)
    print("installer:", *sorted((DESKTOP / "dist-laptop").glob("*.exe")))


if __name__ == "__main__":
    main()
