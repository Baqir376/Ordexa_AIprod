"""Builds a clean judge demo business on whatever DATABASE_URL points at (local or the public server's database).
Usage (backend venv):  python setup_demo.py <code> "<name>" <password> <path to medicine_data.xlsx>"""
import sys

from sqlalchemy import select, update

import ordexa.models  # noqa: F401
from ordexa.cli import main as cli
from ordexa.modules.catalogue.models import Product
from ordexa.modules.tenants.models import Tenant
from ordexa.shared.db import get_sessionmaker

code, name, password, xlsx = sys.argv[1:5]
cli(["create-tenant", "--code", code, "--name", name, "--password", password, "--plan", "plus", "--devices", "200"])
cli(["seed-demo", "--code", code])
cli(["import-products", "--code", code, "--file", xlsx])
with get_sessionmaker()() as s:
    t = s.scalar(select(Tenant).where(Tenant.code == code))
    # the imported list repeats three demo products: keep the demo ones (they have batches and real prices)
    s.execute(update(Product).where(Product.tenant_id == t.id, Product.name.in_(
        ["AUGMENTIN 625MG TAB", "RISEK 20MG CAP", "FLAGYL 400MG TAB"])).values(is_active=False))
    s.execute(update(Product).where(Product.tenant_id == t.id, Product.code.in_(["P004", "P005"])).values(sale_unit="box"))
    s.commit()
print("demo business ready:", code)
