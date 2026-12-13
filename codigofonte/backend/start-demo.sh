#!/bin/sh
# ─────────────────────────────────────────────
# Boot da API na demonstração (Azure Container Apps)
# 1. Espera o MongoDB do próprio app responder
# 2. Roda o seed de exemplo (só age com o banco vazio)
# 3. Sobe a API; o startup dela cria o admin e inicia o dashboard Streamlit
# A API escuta só em localhost: o nginx do front repassa /api e /streamlit.
# ─────────────────────────────────────────────
set -u

for tentativa in $(seq 1 30); do
    python -c "import os, pymongo; pymongo.MongoClient(os.getenv('MONGODB_URL', 'mongodb://127.0.0.1:27017'), serverSelectionTimeoutMS=1000).admin.command('ping')" 2>/dev/null && break
    echo "[start-demo] aguardando o MongoDB (tentativa ${tentativa})"
    sleep 2
done

python seed_demo.py || echo "[start-demo] AVISO: o seed falhou"

exec uvicorn app.main:app \
    --host "${FASTAPI_HOST:-127.0.0.1}" \
    --port "${FASTAPI_PORT:-8000}" \
    --root-path "${API_ROOT_PATH:-}" \
    --proxy-headers \
    --forwarded-allow-ips "*"
