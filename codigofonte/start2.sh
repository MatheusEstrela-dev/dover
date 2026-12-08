#!/bin/bash
# ================================================================
# DÖVER Orquestrador – Matheus@Estrela (v1.24)
# ================================================================

# -------------------- Cores ANSI --------------------
c_fg_black='\033[30m'; c_fg_red='\033[31m'; c_fg_green='\033[32m'; c_fg_yellow='\033[33m'; c_fg_blue='\033[34m'; c_fg_magenta='\033[35m'; c_fg_cyan='\033[36m'; c_fg_white='\033[37m'
c_fg_bright_black='\033[90m'; c_fg_bright_red='\033[91m'; c_fg_bright_green='\033[92m'; c_fg_bright_yellow='\033[93m'; c_fg_bright_blue='\033[94m'; c_fg_bright_magenta='\033[95m'; c_fg_bright_cyan='\033[96m'; c_fg_bright_white='\033[97m'
c_bg_black='\033[40m'; c_bg_red='\033[41m'; c_bg_green='\033[42m'; c_bg_yellow='\033[43m'; c_bg_blue='\033[44m'; c_bg_magenta='\033[45m'; c_bg_cyan='\033[46m'; c_bg_white='\033[47m'
c_bg_bright_black='\033[100m'; c_bg_bright_red='\033[101m'; c_bg_bright_green='\033[102m'; c_bg_bright_yellow='\033[103m'; c_bg_bright_blue='\033[104m'; c_bg_bright_magenta='\033[105m'; c_bg_bright_cyan='\033[106m'; c_bg_bright_white='\033[107m'
c_reset='\033[0m'

# Título da janela
echo -ne "\033]0;Designer by Matheus@Estrela___v1.24\007"

# -------------------- Helpers globais --------------------
_ok()  { echo -e "\033[1;32m✔\033[0m $*"; }
_wrn() { echo -e "\033[1;33m⚠\033[0m $*"; }
_err() { echo -e "\033[1;31m✖\033[0m $*"; }
pause_key(){ read -n 1 -s -r -p "Pressione qualquer tecla para continuar..."; echo; }
pressione_qualquer_tecla(){ read -n 1 -s -r -p "Pressione qualquer tecla para retornar ao menu..."; echo; }

# Descobrir python
detect_python(){
  if command -v python >/dev/null 2>&1; then echo python
  elif command -v python3 >/devnull 2>&1; then echo python3
  else echo ""; fi
}

# Abrir URL (Linux/macOS/WSL)
open_url(){
  local u="$1"
  if command -v xdg-open >/dev/null 2>&1; then xdg-open "$u" >/dev/null 2>&1 || true
  elif command -v open >/dev/null 2>&1; then open "$u" || true
  elif command -v powershell.exe >/dev/null 2>&1; then powershell.exe start "$u" >/dev/null 2>&1 || true
  elif command -v cmd.exe >/dev/null 2>&1; then cmd.exe /c start "" "$(echo "$u" | sed 's/&/^&/g')" >/dev/null 2>&1 || true
  fi
}

# Aviso de porta em uso
port_warn(){
  local p="$1"
  if command -v lsof >/dev/null 2>&1; then
    lsof -i TCP:"$p" -sTCP:LISTEN >/dev/null 2>&1 && _wrn "Porta $p já em uso."
  else
    netstat -ano 2>/dev/null | grep -q ":$p " && _wrn "Porta $p já em uso."
  fi
}

# Caminho do activate da venv (Unix/Windows)
venv_activate(){
  if [[ -f "venv/bin/activate" ]]; then echo "venv/bin/activate"
  elif [[ -f "venv/Scripts/activate" ]]; then echo "venv/Scripts/activate"
  else echo ""; fi
}

# -------------------- Raiz/Dirs/Compose globais --------------------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if command -v git >/dev/null 2>&1 && git -C "$SCRIPT_DIR" rev-parse --show-toplevel >/dev/null 2>&1; then
  ROOT_DIR="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel)"
else
  ROOT_DIR="$SCRIPT_DIR"
fi

INFRA_DIR="${ROOT_DIR}/codigofonte/db"
BACK_DIR="${ROOT_DIR}/codigofonte/backend"
FRONT_DIR="${ROOT_DIR}/codigofonte/frontend"
MOBI_DIR="${ROOT_DIR}/codigofonte/mobile"

INFRA_COMPOSE="${INFRA_DIR}/compose.db.yml"
BACK_COMPOSE="${BACK_DIR}/compose.back.yml"
FRONT_COMPOSE="${FRONT_DIR}/compose.front.yml"
MOBI_COMPOSE="${MOBI_DIR}/compose.mob.yml"

PROJECT_NAME="dover-erp"
GRAPHQL_URL="http://localhost:8000/graphql"
FRONT_URL="http://localhost:3000"
EXPO_URL="http://localhost:19002"

# docker compose (V2 obrigatório)
if docker compose version >/dev/null 2>&1; then COMPOSE_CMD="docker compose"; else
  _err "ERRO: precisa do Docker Compose V2 instalado."; exit 1; fi

# -------------------- DÖCKER (multi-compose) --------------------
DOCKER() {
  clear
  echo -e "\033[1;32m=== DÖVER - Starter (multi-compose) ===\033[0m\n"

  if ! command -v docker &>/dev/null; then _err "Docker não está no PATH"; pause_key; return; fi
  if ! docker info &>/dev/null; then _err "Docker não está em execução"; pause_key; return; fi
  _ok "Docker OK"

  # valida cias dos composes
  for f in "$INFRA_COMPOSE" "$BACK_COMPOSE" "$FRONT_COMPOSE" "$MOBI_COMPOSE"; do
    [[ -f "$f" ]] || { _err "Compose faltando: $f"; pause_key; return; }
  done

  ensure_net(){
    local net="dover-net"
    docker network inspect "$net" >/dev/null 2>&1 || {
      _wrn "Criando rede $net ..."
      docker network create "$net" >/dev/null
      _ok "Rede criada"
    }
  }

  probe_graphql(){
    if command -v curl >/dev/null 2>&1; then
      local code
      code=$(curl -s -o /dev/null -w "%{http_code}" -H 'Content-Type: application/json' \
        -d '{"query":"{ __typename }"}' "$GRAPHQL_URL" || true)
      [[ "$code" == "200" ]]
    else
      return 0
    fi
  }

  open_all(){
    echo "🌐 Front:  $FRONT_URL"
    echo "🔗 Back:   $GRAPHQL_URL"
    echo "📱 Expo:   $EXPO_URL"
    open_url "$FRONT_URL"; open_url "$GRAPHQL_URL"; open_url "$EXPO_URL"
  }

  up_infra(){ ensure_net; ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$INFRA_COMPOSE" up -d; }
  up_api(){   ensure_net; ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$BACK_COMPOSE"  up -d; }
  up_front(){ ensure_net; ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$FRONT_COMPOSE" up -d; }
  up_mobi(){  ensure_net; ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$MOBI_COMPOSE"  up; } # FG p/ QR

  down_infra(){ ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$INFRA_COMPOSE" down -v; }
  down_api(){  ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$BACK_COMPOSE"  down; }
  down_front(){${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$FRONT_COMPOSE" down; }
  down_mobi(){ ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$MOBI_COMPOSE"  down; }
  down_all(){ down_mobi; down_front; down_api; down_infra; }

  build_api(){   ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$BACK_COMPOSE"  build --no-cache; }
  build_front(){ ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$FRONT_COMPOSE" build --no-cache; }
  build_mobi(){  ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$MOBI_COMPOSE"  build --no-cache; }
  build_all(){ build_api; build_front; build_mobi; }

  ps_infra(){  ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$INFRA_COMPOSE" ps; }
  ps_api(){    ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$BACK_COMPOSE"  ps; }
  ps_front(){  ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$FRONT_COMPOSE" ps; }
  ps_mobi(){   ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$MOBI_COMPOSE"  ps; }
  ps_all(){
    echo -e "\033[1;36m== DB ==\033[0m";   ps_infra
    echo -e "\033[1;36m== API ==\033[0m";   ps_api
    echo -e "\033[1;36m== FRONT ==\033[0m"; ps_front
    echo -e "\033[1;36m== MOBILE ==\033[0m";ps_mobi
  }

  logs_all(){
    ${COMPOSE_CMD} -p "$PROJECT_NAME" \
      -f "$INFRA_COMPOSE" -f "$BACK_COMPOSE" -f "$FRONT_COMPOSE" -f "$MOBI_COMPOSE" logs -f
  }

  up_all(){
    for p in 8000 3000 19000 19001 19002 8081 27017; do port_warn "$p"; done
    up_infra
    up_api
    up_front
    echo "⏳ Aguardando GraphQL responder em $GRAPHQL_URL ..."
    for i in {1..30}; do
      if probe_graphql; then _ok "GraphQL OK ($GRAPHQL_URL)"; break; fi
      sleep 2
      [[ $i -eq 30 ]] && _wrn "Backend ainda não respondeu 200."
    done
    open_all
    up_mobi
  }

  exec_in(){
    # uso: DOCKER exec api|frontend|mobile|mongo|redis [bash|sh]
    local svc="$1"; shift || true
    local preferred="${1:-bash}"
    local file=""
    case "$svc" in
      api) file="$BACK_COMPOSE" ;;
      frontend) file="$FRONT_COMPOSE" ;;
      mobile) file="$MOBI_COMPOSE" ;;
      mongo|redis) file="$INFRA_COMPOSE" ;;
      *) _err "Serviço inválido. Use: api|frontend|mobile|mongo|redis"; pause_key; return ;;
    esac
    if ! ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$file" exec "$svc" bash -lc "exit" >/dev/null 2>&1; then
      preferred="sh"
    fi
    echo -e "\033[1;36mAbrindo shell em\033[0m $svc ($preferred)..."
    ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$file" exec "$svc" "$preferred"
  }

  menu_screen(){
    clear
    echo -e "\033[1;32m===== DÖVER – Starter (multi-compose) =====\033[0m"
    echo "1) Subir DB (Mongo + Redis)"
    echo "2) Subir API"
    echo "3) Subir FRONTEND"
    echo "4) Subir MOBILE (Expo) [FG/QR]"
    echo "5) Subir TUDO (1+2+3+4)"
    echo "s) Status   l) Logs   r) Rebuild   d) Down tudo   o) Abrir URLs   q) Sair"
    read -r -p "Escolha: " k
    case "$k" in
      1) up_infra ;;
      2) up_api ;;
      3) up_front ;;
      4) up_mobi ;;
      5) up_all ;;
      s) ps_all ;;
      l) logs_all ;;
      r) build_all ;;
      d) down_all ;;
      o) open_all ;;
      q) return 0 ;;
      *) _wrn "Opção inválida"; pause_key ;;
    esac
  }

  local ACTION="${1:-menu}"
  local TARGET="${2:-}"
  local SHELL_IN="${3:-bash}"

  case "$ACTION" in
    menu) while true; do menu_screen; done ;;
    up)
      case "$TARGET" in
        db|infra) up_infra ;;
        api) up_api ;;
        frontend) up_front ;;
        mobile) up_mobi ;;
        all|'') up_all ;;
        *) _err "Use: DOCKER up [db|api|frontend|mobile|all]"; pause_key; return ;;
      esac ;;
    down)
      case "$TARGET" in
        db|infra) down_infra ;;
        api) down_api ;;
        frontend) down_front ;;
        mobile) down_mobi ;;
        all|'') down_all ;;
        *) _err "Use: DOCKER down [db|api|frontend|mobile|all]"; pause_key; return ;;
      esac ;;
    build) build_all ;;
    logs)  logs_all ;;
    ps)    ps_all ;;
    exec)  exec_in "$TARGET" "$SHELL_IN" ;;
    open)  open_all ;;
    *) echo "Uso: DOCKER [menu|up|down|build|logs|ps|exec|open] [svc]"; pause_key; return ;;
  esac

  echo; pause_key
}

# -------------------- Dependências (Node/Python/Mobile) --------------------
DEPS(){
  clear
  echo -e "${c_fg_bright_green}==================================${c_reset}"
  echo -e "  ${c_fg_bright_green}[2] VERIFICANDO DEPENDÊNCIAS${c_reset}"
  echo -e "${c_fg_bright_green}==================================${c_reset}"
  echo

  echo -e "${c_fg_bright_yellow}Verificando Node.js...${c_reset}"
  if ! command -v node &>/dev/null; then
    _err "Node.js não está instalado!"
    echo -e "${c_fg_bright_cyan}https://nodejs.org/${c_reset}"
    echo; pressione_qualquer_tecla; return
  else
    _ok "Node $(node --version)"
  fi

  echo -e "${c_fg_bright_yellow}Verificando Python...${c_reset}"
  PYBIN="$(detect_python)"
  if [[ -z "$PYBIN" ]]; then
    _err "Python não encontrado! Instale python3."
    echo -e "${c_fg_bright_cyan}https://python.org/${c_reset}"
    echo; pressione_qualquer_tecla; return
  else
    _ok "$($PYBIN --version 2>&1)"
  fi
  echo

  echo -e "${c_fg_bright_green}====== INSTALANDO DEPENDÊNCIAS ======${c_reset}"
  echo

  # Frontend (Node)
  if [[ -f "${FRONT_DIR}/package.json" ]]; then
    echo -e "${c_fg_bright_cyan}[FRONTEND] ${FRONT_DIR}${c_reset}"
    pushd "${FRONT_DIR}" >/dev/null
      if [[ ! -d node_modules ]]; then
        echo -e "${c_fg_bright_yellow}   Instalando...${c_reset}"
        if [[ -f package-lock.json ]]; then
          npm ci --no-audit --no-fund --legacy-peer-deps
        else
          npm install --no-audit --no-fund --legacy-peer-deps
        fi && _ok "   OK" || _err "   Falha"
      else _ok "   Dependências já instaladas"; fi
    popd >/dev/null; echo
  else
    _wrn "[FRONTEND] package.json não encontrado em ${FRONT_DIR}"; echo
  fi

  # Backend (Python)
  if [[ -f "${BACK_DIR}/requirements.txt" ]]; then
    echo -e "${c_fg_bright_cyan}[BACKEND] ${BACK_DIR}${c_reset}"
    if [[ -z "$(venv_activate)" ]]; then
      echo -e "${c_fg_bright_yellow}   Criando venv...${c_reset}"; $PYBIN -m venv venv
    fi
    ACT="$(venv_activate)"
    # shellcheck disable=SC1090
    source "$ACT"
      echo -e "${c_fg_bright_yellow}   Instalando requirements...${c_reset}"
      $PYBIN -m pip install -r "${BACK_DIR}/requirements.txt" --quiet && _ok "   OK" || _err "   Falha"
    deactivate; echo
  else
    _wrn "[BACKEND] requirements.txt não encontrado em ${BACK_DIR}"; echo
  fi

  # Mobile (Node)
  if [[ -f "${MOBI_DIR}/package.json" ]]; then
    echo -e "${c_fg_bright_cyan}[MOBILE] ${MOBI_DIR}${c_reset}"
    pushd "${MOBI_DIR}" >/dev/null
      if [[ ! -d node_modules ]]; then
        echo -e "${c_fg_bright_yellow}   Instalando...${c_reset}"
        if [[ -f package-lock.json ]]; then
          npm ci --no-audit --no-fund --legacy-peer-deps
        else
          npm install --no-audit --no-fund --legacy-peer-deps
        fi && _ok "   OK" || _err "   Falha"
      else _ok "   Dependências já instaladas"; fi
    popd >/dev/null; echo
  else
    _wrn "[MOBILE] package.json não encontrado em ${MOBI_DIR}"; echo
  fi

  echo -e "${c_fg_bright_green}=========== VERIFICAÇÃO CONCLUÍDA ===========${c_reset}"
  echo -e "${c_fg_bright_cyan}Próximos passos:${c_reset}"
  echo -e "${c_fg_bright_white}  1. Use o menu do DOCKER para subir os serviços${c_reset}"
  echo -e "${c_fg_bright_white}  2. Ou rode: ./start.sh up all${c_reset}"
  echo
  pressione_qualquer_tecla
}

# -------------------- Subir apenas DB pela função DB() --------------------
DB(){
  clear
  echo -e "${c_fg_bright_green}==================================${c_reset}"
  echo -e "   ${c_fg_bright_green}[3] INICIANDO BASE DE DADOS${c_reset}"
  echo -e "${c_fg_bright_green}==================================${c_reset}"
  echo
  if [[ ! -f "$INFRA_COMPOSE" ]]; then _err "Compose de DB não encontrado: $INFRA_COMPOSE"; pressione_qualquer_tecla; return; fi
  port_warn 27017
  ${COMPOSE_CMD} -p "$PROJECT_NAME" -f "$INFRA_COMPOSE" up -d && _ok "Infra (DB) no ar"
  echo
  pressione_qualquer_tecla
}

# -------------------- VENV (criar/ativar) --------------------
VENV(){
  clear
  echo -e "${c_fg_bright_green}==================================${c_reset}"
  echo -e "     ${c_fg_bright_green}[4] AMBIENTE VIRTUAL PYTHON${c_reset}"
  echo -e "${c_fg_bright_green}==================================${c_reset}"
  echo

  PYBIN="$(detect_python)"
  if [[ -z "$PYBIN" ]]; then _err "Python não encontrado"; echo; pressione_qualquer_tecla; return; fi
  _ok "$($PYBIN --version 2>&1)"; echo

  if [[ -z "$(venv_activate)" ]]; then
    echo -e "${c_fg_bright_yellow}Criando venv...${c_reset}"
    $PYBIN -m venv venv || { _err "Erro ao criar venv"; pressione_qualquer_tecla; return; }
  fi

  ACT="$(venv_activate)"
  echo -e "${c_fg_bright_yellow}Ativando venv (${ACT})...${c_reset}"
  # shellcheck disable=SC1090
  source "$ACT"

  if [[ -f "${BACK_DIR}/requirements.txt" ]]; then
    echo -e "${c_fg_bright_yellow}Instalando dependências do backend...${c_reset}"
    $PYBIN -m pip install -r "${BACK_DIR}/requirements.txt" --quiet && _ok "Dependências OK" || _err "Falha instalando dependências"
  else
    _wrn "requirements.txt não encontrado em ${BACK_DIR}"
  fi

  deactivate
  echo
  echo -e "${c_fg_bright_cyan}Próximos passos:${c_reset}"
  echo -e "${c_fg_bright_white}  - Use [5] para iniciar o FastAPI${c_reset}"
  echo
  pressione_qualquer_tecla
}

# -------------------- FASTAPI (uvicorn) --------------------
FASTAPI(){
  clear
  echo -e "${c_fg_bright_green}==================================${c_reset}"
  echo -e "  ${c_fg_bright_green}[5] INICIANDO SERVIDOR FASTAPI${c_reset}"
  echo -e "${c_fg_bright_green}==================================${c_reset}"
  echo

  PYBIN="$(detect_python)"
  if [[ -z "$PYBIN" ]]; then _err "Python não encontrado"; echo; pressione_qualquer_tecla; return; fi

  ACT="$(venv_activate)"
  if [[ -z "$ACT" ]]; then _wrn "Venv não encontrada, criando..."; $PYBIN -m venv venv; ACT="$(venv_activate)"; fi
  # shellcheck disable=SC1090
  source "$ACT"

  local MAIN_FILE DIR
  if [[ -f "${BACK_DIR}/app/main.py" ]]; then
    MAIN_FILE="app.main:app"; DIR="${BACK_DIR}"
    _ok "main.py em backend/app/"
  elif [[ -f "${BACK_DIR}/main.py" ]]; then
    MAIN_FILE="main:app"; DIR="${BACK_DIR}"
    _ok "main.py em backend/"
  else
    _err "Arquivo main.py não encontrado em ${BACK_DIR}/app/ ou ${BACK_DIR}/"
    deactivate; echo; pressione_qualquer_tecla; return
  fi

  echo
  echo -e "${c_fg_bright_cyan}Iniciando Uvicorn...${c_reset}"
  echo -e "${c_fg_bright_white}URL:  http://localhost:8000${c_reset}"
  echo -e "${c_fg_bright_white}Docs: http://localhost:8000/docs${c_reset}"
  echo
  read -n 1 -s -r -p "Pressione qualquer tecla para iniciar..." ; echo

  ( cd "$DIR" && $PYBIN -m uvicorn "$MAIN_FILE" --host 0.0.0.0 --port 8000 --reload )

  deactivate
  echo
  echo -e "${c_fg_bright_cyan}Servidor parado.${c_reset}"
  echo
  pressione_qualquer_tecla
}

SAIR(){ clear; echo "Saindo..."; sleep 1; exit 0; }

# -------------------- MAIN MENU OPCIONAL --------------------
MAIN_MENU(){
  while true; do
    clear
    CURRENT_USER=$(whoami); PC_NAME=$(hostname); OS_VERSION=$(uname -srm)
    IPV4_ADDRESS=""
    if command -v ip &>/dev/null; then IPV4_ADDRESS=$(ip -4 addr | grep -oP '(?<=inet\s)\d+(\.\d+){3}' | grep -v "127.0.0.1" | head -n 1); fi
    if [[ -z "$IPV4_ADDRESS" ]] && command -v ifconfig &>/dev/null; then IPV4_ADDRESS=$(ifconfig | grep 'inet ' | grep -v '127.0.0.1' | awk '{print $2}' | head -n 1); fi
    [[ -z "$IPV4_ADDRESS" ]] && IPV4_ADDRESS="Nao encontrado"
    CURRENT_DATETIME=$(date '+%Y-%m-%d %H:%M:%S')

    echo -e ""
    echo -e "${c_fg_bright_blue}                      .EBBv                                   ${c_fg_bright_green}Designer by Matheus@Estrela___v1.24${c_reset}"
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
    echo -e "${c_fg_bright_white}Escolha uma opção e pressione Enter: ${c_reset}"
    read -r CHOICE
    case "$CHOICE" in
      1) DOCKER ;;
      2) DEPS ;;
      3) DB ;;
      4) VENV ;;
      5) FASTAPI ;;
      6) SAIR ;;
      *) echo -e "${c_fg_bright_red}Opção Inválida!${c_reset}"; read -n 1 -s -r ;;
    esac
  done
}

# -------------------- Entrypoint --------------------
if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  DOCKER "${@:-menu}"
fi
