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

#########################################
# Stage de desenvolvimento (hot reload) #
#########################################
FROM base AS dev

# Instala dependências primeiro (cache mais eficiente)
COPY requirements.txt ./
RUN pip install --upgrade pip setuptools wheel && \
    pip install -r requirements.txt

# Copia o código
COPY . .

EXPOSE 8000

# Hot reload com Uvicorn
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

#####################
# Stage de produção #
#####################
FROM base AS prod

COPY requirements.txt ./
RUN pip install --upgrade pip setuptools wheel && \
    pip install --no-cache-dir -r requirements.txt

COPY . .

# Expor porta do FastAPI e do Streamlit
EXPOSE 8000 8501

# Sem reload, adequado para prod
# O Streamlit será iniciado automaticamente pelo main.py
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
