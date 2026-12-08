#!/bin/bash

# ##################################################################
# DEFINIÇÃO DE VARIÁVEIS DE COR
# ##################################################################
# Em Bash, podemos definir os códigos de escape ANSI diretamente.

# --- Cores de Texto (Foreground) ---
c_fg_black='\033[30m'
c_fg_red='\033[31m'
c_fg_green='\033[32m'
c_fg_yellow='\033[33m'
c_fg_blue='\033[34m'
c_fg_magenta='\033[35m'
c_fg_cyan='\033[36m'
c_fg_white='\033[37m'
c_fg_bright_black='\033[90m'
c_fg_bright_red='\033[91m'
c_fg_bright_green='\033[92m'
c_fg_bright_yellow='\033[93m'
c_fg_bright_blue='\033[94m'
c_fg_bright_magenta='\033[95m'
c_fg_bright_cyan='\033[96m'
c_fg_bright_white='\033[97m'

# --- Cores de Fundo (Background) ---
c_bg_black='\033[40m'
c_bg_red='\033[41m'
c_bg_green='\033[42m'
c_bg_yellow='\033[43m'
c_bg_blue='\033[44m'
c_bg_magenta='\033[45m'
c_bg_cyan='\033[46m'
c_bg_white='\033[47m'
c_bg_bright_black='\033[100m'
c_bg_bright_red='\033[101m'
c_bg_bright_green='\033[102m'
c_bg_bright_yellow='\033[103m'
c_bg_bright_blue='\033[104m'
c_bg_bright_magenta='\033[105m'
c_bg_bright_cyan='\033[106m'
c_bg_bright_white='\033[107m'

# --- Reset ---
c_reset='\033[0m'

# Define o título da janela
echo -ne "\033]0;Designer by Matheus@Estrela___v1.23\007"

# ##################################################################
# SEÇÕES DE COMANDOS COMO FUNÇÕES
# ##################################################################


DOCKER() {
    # -------------------- helpers locais --------------------
    _ok()  { echo -e "${c_fg_bright_green}✔${c_reset} $*"; }
    _wrn() { echo -e "${c_fg_bright_yellow}⚠${c_reset} $*"; }
    _err() { echo -e "${c_fg_bright_red}✖${c_reset} $*"; }
    _pause(){ echo; pressione_qualquer_tecla; }

    # Exigir docker compose V2 (profiles requerem V2)
    if docker compose version >/dev/null 2>&1; then
      _COMPOSE="docker compose"
    else
      echo -e "${c_fg_bright_red}ERRO:${c_reset} Este projeto usa 'profiles'. Instale/atualize para ${c_fg_bright_white}docker compose (V2)${c_reset}."
      _pause; return
    fi

        # Root do projeto: preferir raiz do git **somente se** houver um docker-compose.yml lá;
        # senão, usar o diretório do próprio script (mais robusto que usar $PWD ou a home do usuário).
        SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
        ROOT_DIR_CAND=""
        if command -v git >/dev/null 2>&1 && git rev-parse --show-toplevel >/dev/null 2>&1; then
            ROOT_DIR_CAND="$(git rev-parse --show-toplevel)"
        fi

        if [[ -n "$ROOT_DIR_CAND" && -f "${ROOT_DIR_CAND}/docker-compose.yml" ]]; then
            ROOT_DIR="$ROOT_DIR_CAND"
        else
            ROOT_DIR="$SCRIPT_DIR"
        fi

    clear
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo -e "     ${c_fg_bright_green}[1] INICIANDO DOCKER${c_reset}"
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo

    # --------- pré-checagens ---------
    echo -e "${c_fg_bright_yellow}Verificando se o Docker está instalado...${c_reset}"
    if ! command -v docker &>/dev/null; then
        _err "Docker não está instalado ou não está no PATH!"
        _wrn "Instale o Docker Desktop/Engine para continuar."
        _pause; return
    fi

    echo -e "${c_fg_bright_yellow}Verificando se o Docker está em execução...${c_reset}"
    if ! docker info &>/dev/null; then
        _err "O Docker não está em execução!"
        _wrn "Tentando iniciar o Docker automaticamente..."
        echo

        # Executa o script de auto-start
        if bash "${SCRIPT_DIR}/start-docker.sh"; then
            _ok "Docker iniciado com sucesso!"
        else
            _err "Falha ao iniciar Docker automaticamente"
            _wrn "Inicie o Docker Desktop ou daemon manualmente e tente novamente."
            _pause; return
        fi
    else
        _ok "Docker OK"
    fi

    # Compose da raiz
    COMPOSE_FILE="${ROOT_DIR}/docker-compose.yml"
    if [[ ! -f "$COMPOSE_FILE" ]]; then
        _err "Arquivo docker-compose.yml não encontrado na raiz: ${COMPOSE_FILE}"
        _wrn "Entre no diretório correto do projeto ou crie um compose na raiz."
        _pause; return
    fi
    _ok "Compose: ${COMPOSE_FILE}"
    echo

    # --------- parse de argumentos ---------
    # Uso: DOCKER [up|down|logs|ps|build|restart|exec] [profile] [service] [shell]
    local ACTION="${1:-up}"            # padrão: up
    local PROFILE="${2:-dev}"          # padrão: dev (Opção A)
    local SERVICE="${3:-}"             # ex: api
    local SHELL="${4:-bash}"           # ex: bash|sh

    # Faz o compose V2 usar o profile selecionado
    export COMPOSE_PROFILES="$PROFILE"

    # Valida se o profile existe no compose
    if ! ${_COMPOSE} -f "$COMPOSE_FILE" config --profiles | grep -qx "$PROFILE"; then
      _err "Profile '${PROFILE}' não existe neste compose."
      _wrn "Perfis disponíveis:"
      ${_COMPOSE} -f "$COMPOSE_FILE" config --profiles || true
      _pause; return
    fi

    echo -e "${c_fg_bright_green}Iniciando comando:${c_reset} ${_COMPOSE} (arquivo da raiz)"
    echo -e "${c_fg_bright_cyan}Profile:${c_reset} ${PROFILE}"
    echo

    # ---------- helpers de execução ----------
    _wait_health() {
        command -v jq >/dev/null 2>&1 || return 0
        local timeout=90 start now unhealthy
        start=$(date +%s)
        echo -e "${c_fg_bright_yellow}Aguardando healthchecks (até ${timeout}s)...${c_reset}"
        while true; do
            unhealthy=$(${_COMPOSE} -f "$COMPOSE_FILE" ps --format json \
              | jq -r '.[] | select(.Health!="" and .Health!="healthy") | .Name' \
              | wc -l | tr -d ' ')
            [[ "$unhealthy" -eq 0 ]] && { _ok "Todos os serviços healthy (ou sem healthcheck)."; break; }
            now=$(date +%s)
            (( now - start > timeout )) && { _wrn "Timeout de healthcheck."; break; }
            sleep 2
        done
    }

    _run_compose() {
      ${_COMPOSE} -f "$COMPOSE_FILE" "$@"
    }

    # --------- ações ---------
    case "$ACTION" in
      up)
        _run_compose up -d --build
        [[ $? -eq 0 ]] && _ok "CONTAINERS INICIADOS COM SUCESSO!" || { _err "Falha ao subir containers."; _pause; return; }
        _wait_health
        echo
        echo -e "${c_fg_bright_cyan}Status:${c_reset} "; _run_compose ps
        echo
        echo -e "${c_fg_bright_cyan}Dicas:${c_reset}"
        echo -e "  ${c_fg_bright_white}${_COMPOSE} -f ${COMPOSE_FILE} logs -f api${c_reset}"
        echo -e "  ${c_fg_bright_white}${_COMPOSE} -f ${COMPOSE_FILE} down -v${c_reset}"
        ;;

      down)
        _run_compose down -v
        [[ $? -eq 0 ]] && _ok "Stack desligada e volumes removidos." || _err "Falha ao derrubar a stack."
        ;;

      logs)
        _run_compose logs -f ${SERVICE:+$SERVICE}
        ;;

      ps)
        _run_compose ps
        ;;

      build)
        _run_compose build --no-cache
        ;;

      restart)
        if [[ -n "$SERVICE" ]]; then
          _run_compose restart "$SERVICE"
        else
          _run_compose restart
        fi
        ;;

      exec)
        if [[ -z "$SERVICE" ]]; then SERVICE="api"; fi
        echo -e "${c_fg_bright_cyan}Abrindo shell em${c_reset} ${SERVICE} (${SHELL})..."
        _run_compose exec "$SERVICE" "$SHELL"
        ;;

      *)
        echo -e "${c_fg_bright_cyan}Uso:${c_reset} DOCKER [up|down|logs|ps|build|restart|exec] [profile] [service] [shell]"
        echo -e "Exemplos:"
        echo -e "  ${c_fg_bright_white}DOCKER up${c_reset}                  # sobe tudo com build (profile dev)"
        echo -e "  ${c_fg_bright_white}DOCKER logs api${c_reset}           # logs do serviço 'api'"
        echo -e "  ${c_fg_bright_white}DOCKER exec api bash${c_reset}      # entra no container 'api'"
        _pause; return
        ;;
    esac

    echo
    _pause
}

pressione_qualquer_tecla() {
    read -n 1 -s -r -p "Pressione qualquer tecla para retornar ao menu..."
}

DEPS() {
    clear
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo -e "  ${c_fg_bright_green}[2] VERIFICANDO DEPENDÊNCIAS${c_reset}"
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo

    # Verifica o Node.js
    echo -e "${c_fg_bright_yellow}Verificando Node.js...${c_reset}"
    if ! command -v node &> /dev/null; then
        echo -e "${c_fg_bright_red}ERRO: Node.js não está instalado!${c_reset}"
        echo -e "${c_fg_bright_yellow}Por favor, instale o Node.js para continuar.${c_reset}"
        echo -e "${c_fg_bright_cyan}Download: https://nodejs.org/${c_reset}"
        echo; pressione_qualquer_tecla; return
    else
        NODE_VERSION=$(node --version)
        echo -e "${c_fg_bright_green}Node.js encontrado: ${NODE_VERSION}${c_reset}"
    fi

    # Verifica o Python
    echo -e "${c_fg_bright_yellow}Verificando Python...${c_reset}"
    if ! command -v python &> /dev/null; then
        echo -e "${c_fg_bright_red}ERRO: Python não está instalado!${c_reset}"
        echo -e "${c_fg_bright_yellow}Por favor, instale o Python para continuar.${c_reset}"
        echo -e "${c_fg_bright_cyan}Download: https://python.org/${c_reset}"
        echo; pressione_qualquer_tecla; return
    else
        PYTHON_VERSION=$(python --version 2>&1)
        echo -e "${c_fg_bright_green}Python encontrado: ${PYTHON_VERSION}${c_reset}"
    fi

    echo
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo -e "${c_fg_bright_green}  INSTALANDO DEPENDÊNCIAS${c_reset}"
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo

    # Frontend - Node.js
    if [[ -f "frontend/package.json" ]]; then
        echo -e "${c_fg_bright_cyan}[FRONTEND] Verificando dependências Node.js...${c_reset}"
        (
            cd frontend
            if [[ ! -d "node_modules" ]]; then
                echo -e "${c_fg_bright_yellow}   Instalando dependências...${c_reset}"
                if npm install --no-audit --no-fund --silent --legacy-peer-deps; then
                    echo -e "${c_fg_bright_green}   Dependências instaladas!${c_reset}"
                else
                    echo -e "${c_fg_bright_red}   Falha ao instalar dependências!${c_reset}"
                fi
            else
                echo -e "${c_fg_bright_green}   Dependências já instaladas!${c_reset}"
            fi
        )
        echo
    else
        echo -e "${c_fg_bright_yellow}[FRONTEND] package.json não encontrado${c_reset}"; echo
    fi

    # Backend - Python
    if [[ -f "backend/requirements.txt" ]]; then
        echo -e "${c_fg_bright_cyan}[BACKEND] Verificando dependências Python...${c_reset}"
        if [[ ! -f "venv/Scripts/activate" ]]; then
            echo -e "${c_fg_bright_yellow}   Criando ambiente virtual...${c_reset}"
            python -m venv venv
        fi
        echo -e "${c_fg_bright_yellow}   Ativando ambiente virtual e instalando...${c_reset}"
        source venv/Scripts/activate
        if pip install -r backend/requirements.txt --quiet; then
            echo -e "${c_fg_bright_green}   Dependências instaladas!${c_reset}"
        else
            echo -e "${c_fg_bright_red}   Falha ao instalar dependências!${c_reset}"
        fi
        deactivate
        echo
    else
        echo -e "${c_fg_bright_yellow}[BACKEND] requirements.txt não encontrado${c_reset}"; echo
    fi

    # Mobile - React Native
    if [[ -f "mobile/package.json" ]]; then
        echo -e "${c_fg_bright_cyan}[MOBILE] Verificando dependências React Native...${c_reset}"
        (
            cd mobile
            if [[ ! -d "node_modules" ]]; then
                echo -e "${c_fg_bright_yellow}   Instalando dependências...${c_reset}"
                if npm install --no-audit --no-fund --silent --legacy-peer-deps; then
                    echo -e "${c_fg_bright_green}   Dependências instaladas!${c_reset}"
                else
                    echo -e "${c_fg_bright_red}   Falha ao instalar dependências!${c_reset}"
                fi
            else
                echo -e "${c_fg_bright_green}   Dependências já instaladas!${c_reset}"
            fi
        )
        echo
    else
        echo -e "${c_fg_bright_yellow}[MOBILE] package.json não encontrado${c_reset}"; echo
    fi

    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo -e "${c_fg_bright_green}  VERIFICAÇÃO CONCLUÍDA${c_reset}"
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo
    echo -e "${c_fg_bright_cyan}Próximos passos:${c_reset}"
    echo -e "${c_fg_bright_white}  1. Execute a opção [1] para iniciar o Docker${c_reset}"
    echo -e "${c_fg_bright_white}  2. Execute a opção [4] para ativar o ambiente virtual${c_reset}"
    echo
    pressione_qualquer_tecla
}

DB() {
    clear
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo -e "   ${c_fg_bright_green}[3] INICIANDO BASE DE DADOS${c_reset}"
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo
    # Se o banco de dados não iniciar com o Docker, adicione o comando aqui.
    echo "O comando para iniciar a base de dados seria executado aqui."
    echo
    pressione_qualquer_tecla
}

VENV() {
    clear
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo -e "     ${c_fg_bright_green}[4] AMBIENTE VIRTUAL PYTHON${c_reset}"
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo

    # Verifica o Python
    echo -e "${c_fg_bright_yellow}Verificando Python...${c_reset}"
    if ! command -v python &> /dev/null; then
        echo -e "${c_fg_bright_red}ERRO: Python não está instalado!${c_reset}"
        echo; pressione_qualquer_tecla; return
    else
        echo -e "${c_fg_bright_green}Python encontrado!${c_reset}"
    fi
    echo
    echo -e "${c_fg_bright_cyan}Verificando ambiente virtual...${c_reset}"

    if [[ -f "venv/bin/activate" ]]; then
        echo -e "${c_fg_bright_green}Ambiente virtual encontrado!${c_reset}"
        echo -e "${c_fg_bright_yellow}Ativando e verificando dependências...${c_reset}"
        source venv/bin/activate
        if pip list | grep "fastapi" &> /dev/null; then
            echo -e "${c_fg_bright_green}Dependências encontradas!${c_reset}"
            echo
            echo -e "${c_fg_bright_cyan}Status do ambiente virtual:${c_reset}"
            echo -e "${c_fg_bright_white}  - Ambiente: ${c_fg_bright_green}ATIVADO${c_reset}"
            echo -e "${c_fg_bright_white}  - Dependências: ${c_fg_bright_green}INSTALADAS${c_reset}"
            echo
            echo -e "${c_fg_bright_cyan}Comandos disponíveis no shell:${c_reset}"
            echo -e "${c_fg_bright_white}  - pip list (listar pacotes)${c_reset}"
            echo -e "${c_fg_bright_white}  - python -m uvicorn main:app --reload (iniciar servidor)${c_reset}"
            echo -e "${c_fg_bright_white}  - pip install -r backend/requirements.txt (reinstalar)${c_reset}"
        else
            echo -e "${c_fg_bright_yellow}Dependências não encontradas, instalando...${c_reset}"
            if [[ -f "backend/requirements.txt" ]]; then
                if pip install -r backend/requirements.txt --quiet; then
                    echo -e "${c_fg_bright_green}Dependências instaladas com sucesso!${c_reset}"
                else
                    echo -e "${c_fg_bright_red}Erro ao instalar dependências!${c_reset}"
                fi
            else
                echo -e "${c_fg_bright_red}Arquivo backend/requirements.txt não encontrado!${c_reset}"
            fi
        fi
        deactivate
    else
        echo -e "${c_fg_bright_yellow}Ambiente virtual não encontrado.${c_reset}"
        echo -e "${c_fg_bright_cyan}Criando novo ambiente virtual...${c_reset}"
        if python -m venv venv; then
            echo -e "${c_fg_bright_green}Ambiente virtual criado com sucesso!${c_reset}"
            echo -e "${c_fg_bright_yellow}Ativando e instalando dependências...${c_reset}"
            source venv/Scripts/activate
            if [[ -f "backend/requirements.txt" ]]; then
                if pip install -r backend/requirements.txt --quiet; then
                    echo -e "${c_fg_bright_green}Dependências instaladas com sucesso!${c_reset}"
                    echo
                    echo -e "${c_fg_bright_cyan}Ambiente virtual configurado e pronto!${c_reset}"
                else
                    echo -e "${c_fg_bright_red}Erro ao instalar dependências!${c_reset}"
                fi
            else
                echo -e "${c_fg_bright_red}Arquivo backend/requirements.txt não encontrado!${c_reset}"
                echo -e "${c_fg_bright_yellow}Ambiente virtual criado, mas sem dependências.${c_reset}"
            fi
            deactivate
        else
            echo -e "${c_fg_bright_red}Erro ao criar o ambiente virtual!${c_reset}"
        fi
    fi

    echo
    echo -e "${c_fg_bright_cyan}Próximos passos:${c_reset}"
    echo -e "${c_fg_bright_white}  1. Execute a opção [1] para iniciar o Docker${c_reset}"
    echo -e "${c_fg_bright_white}  2. Execute a opção [5] para iniciar o servidor FastAPI${c_reset}"
    echo
    pressione_qualquer_tecla
}

FASTAPI() {
    clear
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo -e "  ${c_fg_bright_green}[5] INICIANDO SERVIDOR FASTAPI${c_reset}"
    echo -e "${c_fg_bright_green}==================================${c_reset}"
    echo

    echo -e "${c_fg_bright_yellow}Verificando ambiente virtual...${c_reset}"
    if [[ ! -f "venv/Scripts/activate" ]]; then
        echo -e "${c_fg_bright_red}Ambiente virtual não encontrado!${c_reset}"
        echo -e "${c_fg_bright_yellow}Execute a opção [4] para criar o ambiente primeiro.${c_reset}"
        echo
        pressione_qualquer_tecla
        return
    fi

    echo -e "${c_fg_bright_yellow}Ativando ambiente virtual...${c_reset}"
    source venv/Scripts/activate
    echo -e "${c_fg_bright_green}Ambiente virtual ativado!${c_reset}"
    echo

    echo -e "${c_fg_bright_yellow}Procurando pelo arquivo main.py...${c_reset}"
    MAIN_FILE=""
    if [[ -f "backend/app/main.py" ]]; then
        MAIN_FILE="app.main:app"
        DIR="backend"
        echo -e "${c_fg_bright_green}Arquivo main.py encontrado em backend/app/${c_reset}"
    elif [[ -f "backend/main.py" ]]; then
        MAIN_FILE="main:app"
        DIR="backend"
        echo -e "${c_fg_bright_green}Arquivo main.py encontrado em backend/${c_reset}"
    else
        echo -e "${c_fg_bright_red}Arquivo main.py não encontrado!${c_reset}"
        echo -e "${c_fg_bright_yellow}Verifique se o arquivo main.py existe em 'backend/app/' ou 'backend/'${c_reset}"
        deactivate
        echo
        pressione_qualquer_tecla
        return
    fi
    
    echo
    echo -e "${c_fg_bright_cyan}Iniciando servidor FastAPI...${c_reset}"
    echo -e "${c_fg_bright_white}URL: http://localhost:8000${c_reset}"
    echo -e "${c_fg_bright_white}Docs: http://localhost:8000/docs${c_reset}"
    echo -e "${c_fg_bright_white}Para parar o servidor: Ctrl+C${c_reset}"
    echo
    read -n 1 -s -r -p "Pressione qualquer tecla para iniciar o servidor..."
    
    # Inicia o servidor FastAPI
    (
      cd "$DIR"
      python -m uvicorn "$MAIN_FILE" --host 0.0.0.0 --port 8000 --reload
    )
    
    deactivate
    echo
    echo -e "${c_fg_bright_cyan}Servidor parado.${c_reset}"
    echo
    pressione_qualquer_tecla
}

SAIR() {
    clear
    echo "Saindo..."
    sleep 1
    exit 0
}

# ##################################################################
# LOOP PRINCIPAL DO MENU
# ##################################################################
while true; do
    clear

    # --- Coleta de informações do sistema ---
    CURRENT_USER=$(whoami)
    PC_NAME=$(hostname)
    OS_VERSION=$(uname -srm)
    
    # Tenta obter o endereço IPv4 de forma mais compatível (primeiro 'ip', depois 'ifconfig')
    IPV4_ADDRESS=""
    if command -v ip &> /dev/null; then
        IPV4_ADDRESS=$(ip -4 addr | grep -oP '(?<=inet\s)\d+(\.\d+){3}' | grep -v "127.0.0.1" | head -n 1)
    fi
    if [[ -z "$IPV4_ADDRESS" ]] && command -v ifconfig &> /dev/null; then
        IPV4_ADDRESS=$(ifconfig | grep 'inet ' | grep -v '127.0.0.1' | awk '{print $2}' | head -n 1)
    fi
    if [[ -z "$IPV4_ADDRESS" ]]; then
        IPV4_ADDRESS="Nao encontrado"
    fi

    CURRENT_DATETIME=$(date '+%Y-%m-%d %H:%M:%S')

    # --- Exibição da Interface Gráfica ---
    echo -e ""
    echo -e "${c_fg_bright_blue}                      .EBBv                                   ${c_fg_bright_green}Designer by Matheus@Estrela___v1.23${c_reset}"
    echo -e "${c_fg_bright_blue}                    sBQBBBB vZ                                ${c_fg_bright_cyan}|----------------------------------|${c_reset}"
    echo -e "${c_fg_bright_blue}                 iBBBBBBBBBQ BB7                              ${c_fg_bright_white}| [1] Iniciar Docker               |${c_reset}"
    echo -e "${c_fg_bright_blue}              .PBBBBBBBBBBBB1 BBBi                            ${c_fg_bright_magenta}| [2] Verificar Dependências       |${c_reset}"
    echo -e "${c_fg_bright_blue}            YBBBBBBQBQBQBBBBB  BBBB:                          ${c_fg_bright_white}| [3] Iniciar Base de Dados        |${c_reset}"
    echo -e "${c_fg_bright_blue}         iMBBBBBBBBBQBBBBBBBBB 1BBBBB:                        ${c_fg_bright_magenta}| [4] Ambiente Virtual             |${c_reset}"
    echo -e "${c_fg_bright_blue}      .KBBBBBBBBBBBBBBBBBBBBBBg BBBBBBB.                      ${c_fg_bright_white}| [5] Iniciar Servidor FastAPI     |${c_reset}"
    echo -e "${c_fg_bright_blue}    7BBBBBBBQBQBBBQBBBBBBBBBBBBr BBBgKBBB.                    ${c_fg_bright_magenta}| [6] Sair                         |${c_reset}"
    echo -e "${c_fg_bright_blue}    7BBBBBBBQBQBBBQBBBBBBBBBBBBr BBBgKBBB.                    ${c_fg_bright_white}|__________________________________|${c_reset}"
    echo -e "${c_fg_bright_blue}  .BBBBI    QBBBBBBBBBBBBBBBBBBB iBB.  uBB:                   ${c_fg_bright_white}|${c_reset}"
    echo -e "${c_fg_bright_blue}   BBB.     BBBBv    BBBBBBBgQBBB gBB   rBB                   ${c_fg_bright_white}| ${c_fg_bright_cyan}${CURRENT_DATETIME}${c_reset}"
    echo -e "${c_fg_bright_blue}   LBB:    :QBBB      BBBBD    iBBK BBB:  BBj                 ${c_fg_bright_white}|${c_reset}"
    echo -e "${c_fg_bright_blue}    BBBBBBBBBBB    rBBBBM     UBBB :QBBBBBBB                  ${c_fg_bright_white}| ${c_fg_bright_white}OS: ${c_fg_bright_cyan}${OS_VERSION}${c_reset}"
    echo -e "${c_fg_bright_blue}    :BBBBBBBBQBBBBBBBBBBB   :QBBB5   1BBBBBBB                 ${c_fg_bright_white}| ${c_fg_bright_white}Utilizador: ${c_fg_bright_cyan}${CURRENT_USER}${c_reset}"
    echo -e "${c_fg_red}     BBBBBBBBBBBBBBBBBQBQBQBBBgi rQBs  rBBBBBi                ${c_fg_bright_white}| ${c_fg_bright_white}Computador: ${c_fg_bright_cyan}${PC_NAME}${c_reset}"
    echo -e "${c_fg_red}      BQBBBBBBBBBQBBBBBBBBBBY.:gBBBBBBm  :BBBB                ${c_fg_bright_white}| ${c_fg_bright_white}IPV4: ${c_fg_bright_cyan}${IPV4_ADDRESS}${c_reset}"
    echo -e "${c_fg_red}      KBBBBBBBQBBBBBBBBBBI. rBBg:.:BBBBBD  .QBR               ${c_fg_bright_white}|${c_reset}"
    echo -e "${c_fg_red}       BBQBBBBBBBBBBBBD: .qBBB     sBBBBBBB:  B:              ${c_fg_bright_white}|----------------------------------|${c_reset}"
    echo -e "${c_fg_red}       vBBQBBBBBBBBB7..JBBQBBj    7BQBBBBBBBB7                ${c_bg_black}  ${c_reset} ${c_bg_red}  ${c_reset} ${c_bg_green}  ${c_reset} ${c_bg_yellow}  ${c_reset} ${c_bg_blue}  ${c_reset} ${c_bg_magenta}  ${c_reset} ${c_bg_cyan}  ${c_reset} ${c_bg_white}  ${c_reset}"
    echo -e "${c_fg_red}        BBBBBQBBB5. 7BBBBBBQBBBdBBBBBBRJYgBBBBBB              ${c_bg_bright_black}  ${c_reset} ${c_bg_bright_red}  ${c_reset} ${c_bg_bright_green}  ${c_reset} ${c_bg_bright_yellow}  ${c_reset} ${c_bg_bright_blue}  ${c_reset} ${c_bg_bright_magenta}  ${c_reset} ${c_bg_bright_cyan}  ${c_reset} ${c_bg_bright_white}  ${c_reset}"
    echo -e "${c_fg_red}        .BBBBBDi iQBBBBBBBQBQBBBBBQBE     QBBBBB"
    echo -e "${c_fg_red}         BBBJ..vBBZ.   BBBBBBBBBBQBB     JBBBgi"
    echo -e "${c_fg_red}           .7QBBB      BBBBBBBBBBBBBRvvQBBQr"
    echo -e "${c_fg_red}           BBQBQB:   iBBBBBBBBBBBBBQBQBQ1"
    echo -e "${c_fg_red}             UBBBBBBBBBBBq.  .BBBBQBBj"
    echo -e "${c_fg_red}                5BBBBBBB.     BBBB1"
    echo -e "${c_fg_red}                  .mBBBBi   YBBK."
    echo -e "${c_fg_red}                     .PBBBBBBr${c_reset}"
    echo

    # --- Captura da escolha do usuário ---
    echo -e "${c_fg_bright_white}Escolha uma opção e pressione Enter: ${c_reset}"
    read -r CHOICE

    case "$CHOICE" in
        1) DOCKER ;;
        2) DEPS ;;
        3) DB ;;
        4) VENV ;;
        5) FASTAPI ;;
        6) SAIR ;;
        *)
            echo -e "${c_fg_bright_red}Opção Inválida!${c_reset} Pressione qualquer tecla para tentar novamente."
            read -n 1 -s -r
            ;;
    esac
done