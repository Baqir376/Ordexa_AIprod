cd /d/AIProdProject/voicebench
MAN=nospeech_manifest.json PREFIX=nospeech_ .venv/Scripts/python -u run_real.py old prod
MAN=realnoise_manifest.json PREFIX=street_ .venv/Scripts/python -u run_real.py old prod
.venv/Scripts/python -u run_real.py old prod raw_cat
