# syntax=docker/dockerfile:1.7

############################
# Base (Python 3.12)
############################
FROM python:3.12-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PYTHONPATH=/app

WORKDIR /app

# Dependências nativas mínimas
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential curl && \
    rm -rf /var/lib/apt/lists/*

# Dependências travadas pelo uv.lock. O requirements.txt não fixa versões, e as versões
# novas de beanie/motor e strawberry-graphql quebram a API (init_beanie e GraphQLRouter).
COPY pyproject.toml uv.lock ./
RUN pip install --upgrade pip setuptools wheel uv && \
    uv export --frozen --no-dev --no-hashes --no-emit-project -o /tmp/requirements.lock.txt

#########################################
# Stage de desenvolvimento (hot reload) #
#########################################
FROM base AS dev

# Instala dependências primeiro (cache mais eficiente)
RUN pip install -r /tmp/requirements.lock.txt

# Copia o código
COPY . .

EXPOSE 8000

# Hot reload com Uvicorn
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

#####################
# Stage de produção #
#####################
FROM base AS prod

RUN pip install --no-cache-dir -r /tmp/requirements.lock.txt

COPY . .

# Expor porta do FastAPI e do Streamlit
EXPOSE 8000 8501

# Sem reload, adequado para prod
# O Streamlit será iniciado automaticamente pelo main.py
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
