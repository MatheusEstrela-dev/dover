# 🐍 GUIA DE TROUBLESHOOTING: Python + Docker + Dependências

## 🚨 PROBLEMA COMUM: ModuleNotFoundError

### 📋 Situação Encontrada

```bash
PS C:\Users\kdes\Documentos\GitHub\Dover\codigofonte\backend> python migrar_pedidos_aprimorados.py
Traceback (most recent call last):
  File "migrar_pedidos_aprimorados.py", line 17, in <module>
    from app.database import connect_to_mongo, close_mongo_connection
  File "app\database.py", line 1, in <module>
    from motor.motor_asyncio import AsyncIOMotorClient
ModuleNotFoundError: No module named 'motor'
```

### 🔍 ANÁLISE DO PROBLEMA

#### Por que acontece?

1. **Ambiente Python local** não tem as dependências instaladas
2. **Script executado fora do container** Docker
3. **Dependências só existem dentro do container**

#### Ambientes diferentes:

```
🖥️  Sistema Local (Windows)     vs.    🐳 Container Docker
├── Python padrão do Windows          ├── Python 3.12-slim
├── Sem dependências do projeto       ├── Todas dependências instaladas
└── Sem acesso ao MongoDB Azure       └── Configurado para Azure
```

---

## ✅ SOLUÇÕES CORRETAS

### 1. EXECUTAR DENTRO DO CONTAINER (RECOMENDADO)

#### Método 1: Comando direto

```bash
# ✅ CORRETO - Executa dentro do container
docker exec -it dover-backend python migrar_pedidos_aprimorados.py
```

#### Método 2: Entrar no container

```bash
# Entrar no container
docker exec -it dover-backend bash

# Dentro do container:
python migrar_pedidos_aprimorados.py
```

#### Método 3: Via docker-compose

```bash
# Executar serviço específico
docker-compose exec backend python migrar_pedidos_aprimorados.py
```

### 2. INSTALAR DEPENDÊNCIAS LOCALMENTE (ALTERNATIVO)

#### Se quiser rodar scripts localmente:

```bash
# 1. Criar ambiente virtual
cd codigofonte/backend
python -m venv venv

# 2. Ativar ambiente (Windows)
venv\Scripts\activate

# 3. Instalar dependências
pip install -r requirements.txt

# 4. Configurar variáveis de ambiente
# Copie as variáveis do .env para o ambiente local

# 5. Executar script
python migrar_pedidos_aprimorados.py
```

---

## 🎯 QUANDO USAR CADA MÉTODO

### 🐳 **DOCKER (Recomendado para produção)**

**✅ Vantagens:**

- Ambiente isolado e consistente
- Todas dependências já instaladas
- Mesma configuração que produção
- Não polui sistema local

**❌ Desvantagens:**

- Precisa container rodando
- Comandos mais longos

**🎯 Use quando:**

- Executar scripts de migração
- Testar em ambiente controlado
- Trabalhar em equipe
- Deploy para produção

### 🖥️ **LOCAL (Para desenvolvimento rápido)**

**✅ Vantagens:**

- Execução mais rápida
- Debug mais fácil
- IDE integrado

**❌ Desvantagens:**

- Pode ter diferenças de ambiente
- Precisa instalar dependências
- Configurar variáveis manualmente

**🎯 Use quando:**

- Desenvolvimento ativo de scripts
- Debugging detalhado
- Testes rápidos

---

## 📚 EXEMPLOS PRÁTICOS

### Cenário 1: Script de Migração

```bash
# ❌ ERRO - Roda no Windows sem dependências
python migrar_pedidos_aprimorados.py

# ✅ CORRETO - Roda no container com dependências
docker exec -it dover-backend python migrar_pedidos_aprimorados.py
```

### Cenário 2: Teste da API

```bash
# ❌ ERRO - Tenta conectar localmente
python test_api.py

# ✅ CORRETO - Roda no ambiente Docker
docker exec -it dover-backend python test_api.py
```

### Cenário 3: Debug de Código

```bash
# Para debug, pode instalar localmente:
cd codigofonte/backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

# Configurar .env local
copy ..\.env .env

# Agora pode rodar:
python migrar_pedidos_aprimorados.py
```

---

## 🔧 CONFIGURAÇÃO DE AMBIENTE LOCAL (OPCIONAL)

### 1. Estrutura Recomendada

```
backend/
├── venv/                    # Ambiente virtual Python
├── .env                     # Cópia das variáveis (para local)
├── app/
├── requirements.txt
└── migrar_pedidos_aprimorados.py
```

### 2. Script de Setup Local

Crie `setup_local.bat`:

```batch
@echo off
echo 🐍 Configurando ambiente Python local...

REM Criar ambiente virtual
python -m venv venv

REM Ativar ambiente
call venv\Scripts\activate

REM Instalar dependências
pip install -r requirements.txt

REM Copiar configurações
copy ..\.env .env

echo ✅ Ambiente configurado!
echo Para ativar: venv\Scripts\activate
pause
```

### 3. Executar Setup

```bash
cd codigofonte/backend
setup_local.bat
```

---

## 🚨 PROBLEMAS COMUNS E SOLUÇÕES

### Problema 1: Container não encontrado

```bash
docker exec -it dover-backend python script.py
# Error: No such container: dover-backend
```

**Solução:**

```bash
# Verificar containers rodando
docker ps

# Se não estiver rodando:
cd codigofonte
docker-compose --profile dev up -d

# Aguardar container iniciar
docker logs dover-backend
```

### Problema 2: Script não encontrado no container

```bash
docker exec -it dover-backend python migrar_pedidos_aprimorados.py
# python: can't open file 'migrar_pedidos_aprimorados.py'
```

**Solução:**

```bash
# Verificar se arquivo existe no container
docker exec -it dover-backend ls -la

# Se não existir, verificar volume mapping no docker-compose.yml:
# volumes:
#   - ./backend:/app
```

### Problema 3: Variáveis de ambiente não carregam

```bash
# Script roda mas não conecta ao banco
```

**Solução:**

```bash
# Verificar se .env existe
ls -la codigofonte/.env

# Verificar se container carregou variáveis
docker exec -it dover-backend env | grep DATABASE_TYPE

# Reiniciar container se necessário
docker restart dover-backend
```

### Problema 4: Permissões no Windows

```bash
# Erro de permissão ao executar scripts
```

**Solução:**

```bash
# Executar PowerShell como administrador
# Ou usar Docker Desktop no modo privilegiado
```

---

## 📋 CHECKLIST DE TROUBLESHOOTING

Quando um script Python não funciona:

### 1. Verificar Ambiente

- [ ] Container está rodando? (`docker ps`)
- [ ] Arquivo existe? (`docker exec -it dover-backend ls`)
- [ ] Dependências instaladas? (verificar Dockerfile/requirements.txt)

### 2. Verificar Configuração

- [ ] Arquivo .env existe? (`ls codigofonte/.env`)
- [ ] Variáveis carregadas? (`docker exec -it dover-backend env`)
- [ ] Conexão com banco? (verificar logs)

### 3. Testar Execução

- [ ] Script roda no container? (`docker exec -it dover-backend python script.py`)
- [ ] API responde? (`curl http://localhost:8000/health`)
- [ ] GraphQL acessível? (http://localhost:8000/graphql)

### 4. Debug Avançado

- [ ] Logs do container (`docker logs dover-backend`)
- [ ] Entrar no container (`docker exec -it dover-backend bash`)
- [ ] Testar conexão manual (`python -c "import motor; print('OK')"`)

---

## 🎯 RESUMO EXECUTIVO

### ❌ **NUNCA FAÇA:**

```bash
# Executar scripts Python diretamente no Windows sem dependências
python migrar_pedidos_aprimorados.py
```

### ✅ **SEMPRE FAÇA:**

```bash
# Executar dentro do container Docker com dependências
docker exec -it dover-backend python migrar_pedidos_aprimorados.py
```

### 🔄 **FLUXO CORRETO:**

1. **Verificar containers**: `docker ps`
2. **Executar no container**: `docker exec -it dover-backend python script.py`
3. **Verificar resultado**: Logs ou API response
4. **Se erro**: Verificar logs (`docker logs dover-backend`)

### 💡 **DICA FINAL:**

O Docker isola ambientes para garantir consistência. Use sempre o ambiente Docker para scripts que dependem das configurações do projeto!

---

**🎯 RESULTADO**: Seguindo este guia, você nunca mais terá problemas de `ModuleNotFoundError` e saberá exatamente quando usar cada ambiente!
