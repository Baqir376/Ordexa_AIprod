"""Ordexa on one laptop (judge / trial edition): starts a private PostgreSQL and the Ordexa server on this PC.

The desktop app starts this with the bundled Python and keeps its stdin open; when the app closes (stdin ends) the
server and the database stop. Nothing listens outside this PC (127.0.0.1 only).

    python run_local.py --data <folder> [--api-port 47800] [--pg-port 54329]

First start: creates the database, applies migrations and builds the demo business (code "demo", admin
"admin", password "judge-demo-2026") with the medicine catalogue. Later starts reuse it.
"""
from __future__ import annotations

import argparse
import logging
import os
import secrets
import subprocess
import sys
import threading
from pathlib import Path

HERE = Path(__file__).resolve().parent  # server/app
SERVER = HERE.parent  # server/
PG_BIN = SERVER / "pgsql" / "bin"
FFMPEG_DIR = SERVER / "ffmpeg"
NO_WINDOW = 0x08000000 if os.name == "nt" else 0  # CREATE_NO_WINDOW: no console flashes on the judge's screen

DEMO_CODE, DEMO_NAME, DEMO_ADMIN, DEMO_PASSWORD = "demo", "Demo Pharma Distributors", "admin", "judge-demo-2026"

log = logging.getLogger("ordexa.local")


def pg(cmd: str, *args: str, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run([str(PG_BIN / f"{cmd}.exe"), *args], capture_output=True, text=True, check=check,
                          creationflags=NO_WINDOW)


def load_env_file(path: Path) -> None:
    """KEY=value lines (e.g. GROQ_API_KEY=...) for the AI; values already in the environment win."""
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"'))


def start_database(data: Path, port: int) -> None:
    pgdata = data / "pgdata"
    if not (pgdata / "PG_VERSION").exists():
        log.info("first start: creating the database")
        pg("initdb", "-D", str(pgdata), "-U", "ordexa", "-A", "trust", "-E", "UTF8", "--no-locale")
    if pg("pg_ctl", "status", "-D", str(pgdata), check=False).returncode == 0:
        log.info("database already running")
        return
    # No pipes here: the server inherits pg_ctl's handles, so capturing its output would wait forever.
    r = subprocess.run([str(PG_BIN / "pg_ctl.exe"), "start", "-D", str(pgdata), "-w", "-t", "90",
                        "-l", str(data / "postgres.log"), "-o", f"-p {port} -c listen_addresses=127.0.0.1"],
                       stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                       creationflags=NO_WINDOW)
    if r.returncode != 0:
        raise SystemExit(f"database did not start (see {data / 'postgres.log'})")


def stop_database(data: Path) -> None:
    pg("pg_ctl", "stop", "-D", str(data / "pgdata"), "-m", "fast", "-w", "-t", "30", check=False)


def ensure_db_exists(port: int) -> None:
    import psycopg

    with psycopg.connect(f"host=127.0.0.1 port={port} user=ordexa dbname=postgres", autocommit=True) as c:
        if not c.execute("select 1 from pg_database where datname = 'ordexa'").fetchone():
            c.execute("create database ordexa")


def ensure_demo_business() -> None:
    import ordexa.models  # noqa: F401
    from ordexa.cli import main as cli
    from ordexa.modules.catalogue.models import Product
    from ordexa.modules.tenants.models import Tenant
    from ordexa.shared.db import get_sessionmaker
    from sqlalchemy import select, update

    with get_sessionmaker()() as s:
        if s.scalar(select(Tenant).where(Tenant.code == DEMO_CODE)):
            return
    log.info("first start: building the demo business (about a minute)")
    cli(["create-tenant", "--code", DEMO_CODE, "--name", DEMO_NAME, "--admin", DEMO_ADMIN, "--password", DEMO_PASSWORD,
         "--plan", "plus", "--devices", "50"])
    cli(["seed-demo", "--code", DEMO_CODE])
    products = HERE / "demo" / "products.xlsx"
    if products.exists():
        cli(["import-products", "--code", DEMO_CODE, "--file", str(products)])
        with get_sessionmaker()() as s:
            t = s.scalar(select(Tenant).where(Tenant.code == DEMO_CODE))
            # the list repeats three demo products: keep the demo ones (they have batches and real prices)
            s.execute(update(Product).where(Product.tenant_id == t.id, Product.name.in_(
                ["AUGMENTIN 625MG TAB", "RISEK 20MG CAP", "FLAGYL 400MG TAB"])).values(is_active=False))
            s.execute(update(Product).where(Product.tenant_id == t.id, Product.code.in_(["P004", "P005"]))
                      .values(sale_unit="box"))
            s.commit()


def watch_parent(data: Path) -> None:
    """The app holds our stdin open. When it closes (app quit, or crashed) stop the database and exit."""
    try:
        while sys.stdin.read(1):
            pass
    except Exception:  # noqa: BLE001 - any stdin error means the app is gone
        pass
    log.info("app closed: stopping")
    stop_database(data)
    os._exit(0)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", required=True, help="folder for the database and logs")
    ap.add_argument("--api-port", type=int, default=47800)
    ap.add_argument("--pg-port", type=int, default=54329)
    args = ap.parse_args()
    data = Path(args.data)
    data.mkdir(parents=True, exist_ok=True)
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s",
                        handlers=[logging.StreamHandler(sys.stdout)])

    # AI key(s): bundled with the kit (server/app/ai.env), or the judge's own (<data>/ai.env, wins)
    load_env_file(data / "ai.env")
    load_env_file(HERE / "ai.env")
    secret_file = data / "jwt-secret"
    if not secret_file.exists():
        secret_file.write_text(secrets.token_hex(32), encoding="utf-8")
    os.environ.update({
        "ORDEXA_DATABASE_URL": f"postgresql+psycopg://ordexa@127.0.0.1:{args.pg_port}/ordexa",
        "ORDEXA_JWT_SECRET": secret_file.read_text(encoding="utf-8").strip(),
        "ORDEXA_EMBEDDED_WORKERS": "true",
        "ORDEXA_ENVIRONMENT": "local",
        "PATH": f"{FFMPEG_DIR}{os.pathsep}{os.environ.get('PATH', '')}",  # voice-note clean-up
    })
    os.chdir(HERE)  # alembic.ini and migrations/ live here

    start_database(data, args.pg_port)
    threading.Thread(target=watch_parent, args=(data,), daemon=True).start()
    try:
        ensure_db_exists(args.pg_port)
        from ordexa.cli import main as cli

        cli(["migrate"])
        ensure_demo_business()
        import uvicorn

        log.info("Ordexa is running at http://127.0.0.1:%s", args.api_port)
        uvicorn.run("ordexa.apps.api:app", host="127.0.0.1", port=args.api_port, log_level="info")
    finally:
        stop_database(data)


if __name__ == "__main__":
    main()
