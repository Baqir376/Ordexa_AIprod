cd /d/AIProdProject/voicebench
MAN=manifest.json PREFIX=syn_ .venv/Scripts/python -u run_real.py gentle
.venv/Scripts/python -u run_real.py gentle
MAN=realnoise_manifest.json PREFIX=street_ .venv/Scripts/python -u run_real.py roman urdup
MAN=real/cs_manifest.json PREFIX=cs_ .venv/Scripts/python -u run_real.py roman urdup gentle
MAN=manifest.json PREFIX=syn_ .venv/Scripts/python -u run_real.py roman urdup
