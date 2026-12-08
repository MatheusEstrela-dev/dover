#!/bin/bash

###############################################################################
# Script de Backup Automático - Projeto Dover
# Realiza backup de containers, volumes, databases e código
###############################################################################

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configurações
BACKUP_DIR="${BACKUP_DIR:-/var/jenkins_home/backups}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_TYPE="${1:-scheduled}"  # scheduled, pre-deploy, post-deploy
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-30}"

# Azure Storage (opcional)
AZURE_UPLOAD="${AZURE_UPLOAD:-true}"
AZURE_CONTAINER="${AZURE_CONTAINER:-dover-backups}"

# Funções auxiliares
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

success() {
    echo -e "${GREEN}✅ $1${NC}"
}

error() {
    echo -e "${RED}❌ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Criar diretório de backup
CURRENT_BACKUP_DIR="${BACKUP_DIR}/${BACKUP_TYPE}_${TIMESTAMP}"
mkdir -p "${CURRENT_BACKUP_DIR}"

log "🚀 Iniciando backup (Tipo: ${BACKUP_TYPE})"
log "📁 Diretório: ${CURRENT_BACKUP_DIR}"

###############################################################################
# 1. BACKUP DE CONTAINERS DOCKER
###############################################################################

backup_containers() {
    log "🐳 Fazendo backup de containers Docker..."

    local containers_dir="${CURRENT_BACKUP_DIR}/containers"
    mkdir -p "${containers_dir}"

    # Lista de containers para backup
    local containers=("dover-frontend" "dover-backend" "dover-mongo")

    for container in "${containers[@]}"; do
        if docker ps -a --format '{{.Names}}' | grep -q "^${container}$"; then
            log "📦 Exportando container: ${container}"

            # Commit do container
            docker commit "${container}" "backup/${container}:${TIMESTAMP}"

            # Save da imagem
            docker save "backup/${container}:${TIMESTAMP}" | gzip > "${containers_dir}/${container}.tar.gz"

            # Remover imagem de backup
            docker rmi "backup/${container}:${TIMESTAMP}"

            success "Container ${container} exportado"
        else
            warning "Container ${container} não encontrado"
        fi
    done
}

###############################################################################
# 2. BACKUP DE VOLUMES DOCKER
###############################################################################

backup_volumes() {
    log "💾 Fazendo backup de volumes Docker..."

    local volumes_dir="${CURRENT_BACKUP_DIR}/volumes"
    mkdir -p "${volumes_dir}"

    # Lista de volumes para backup
    local volumes=("jenkins_home" "dover_mongodb_data" "backup_mongodb_data")

    for volume in "${volumes[@]}"; do
        if docker volume ls --format '{{.Name}}' | grep -q "^${volume}$"; then
            log "💿 Exportando volume: ${volume}"

            # Backup do volume usando container temporário
            docker run --rm \
                -v "${volume}:/data" \
                -v "${volumes_dir}:/backup" \
                alpine \
                tar czf "/backup/${volume}.tar.gz" -C /data .

            success "Volume ${volume} exportado"
        else
            warning "Volume ${volume} não encontrado"
        fi
    done
}

###############################################################################
# 3. BACKUP DE DATABASES
###############################################################################

backup_databases() {
    log "🗄️  Fazendo backup de databases..."

    local db_dir="${CURRENT_BACKUP_DIR}/databases"
    mkdir -p "${db_dir}"

    # MongoDB
    if docker ps --format '{{.Names}}' | grep -q "dover-mongo"; then
        log "🍃 Fazendo backup do MongoDB..."

        docker exec dover-mongo mongodump \
            --out=/tmp/mongodump_${TIMESTAMP} \
            --gzip

        docker cp dover-mongo:/tmp/mongodump_${TIMESTAMP} "${db_dir}/mongodb"

        docker exec dover-mongo rm -rf /tmp/mongodump_${TIMESTAMP}

        success "MongoDB backup concluído"
    fi

    # MongoDB Backup Metadata (dover-backup-db)
    if docker ps --format '{{.Names}}' | grep -q "dover-backup-db"; then
        log "🍃 Fazendo backup do MongoDB (Metadata)..."

        docker exec dover-backup-db mongodump \
            --db=backups \
            --out=/tmp/mongodump_metadata_${TIMESTAMP} \
            --gzip

        docker cp dover-backup-db:/tmp/mongodump_metadata_${TIMESTAMP} "${db_dir}/mongodb_metadata"

        docker exec dover-backup-db rm -rf /tmp/mongodump_metadata_${TIMESTAMP}

        success "MongoDB Metadata backup concluído"
    fi
}

###############################################################################
# 4. BACKUP DE CÓDIGO E CONFIGURAÇÕES
###############################################################################

backup_code() {
    log "📝 Fazendo backup de código e configurações..."

    local code_dir="${CURRENT_BACKUP_DIR}/code"
    mkdir -p "${code_dir}"

    # Git info
    if [ -d ".git" ]; then
        git log -1 --format="%H%n%an%n%ae%n%s" > "${code_dir}/git_info.txt"
        git diff > "${code_dir}/git_diff.txt" 2>/dev/null || true
    fi

    # Arquivos de configuração importantes
    local config_files=(
        ".env"
        "docker-compose.yml"
        "Jenkinsfile"
        "jenkins/docker-compose.yml"
        "codigofonte/frontend/Dockerfile"
        "codigofonte/backend/Dockerfile"
    )

    for file in "${config_files[@]}"; do
        if [ -f "${file}" ]; then
            mkdir -p "${code_dir}/$(dirname ${file})"
            cp "${file}" "${code_dir}/${file}"
        fi
    done

    success "Código e configurações salvos"
}

###############################################################################
# 5. BACKUP DE LOGS
###############################################################################

backup_logs() {
    log "📋 Fazendo backup de logs..."

    local logs_dir="${CURRENT_BACKUP_DIR}/logs"
    mkdir -p "${logs_dir}"

    # Logs do Docker
    local containers=("dover-frontend" "dover-backend" "dover-mongo" "dover-jenkins")

    for container in "${containers[@]}"; do
        if docker ps --format '{{.Names}}' | grep -q "^${container}$"; then
            docker logs "${container}" > "${logs_dir}/${container}.log" 2>&1 || true
        fi
    done

    success "Logs salvos"
}

###############################################################################
# 6. GERAR METADATA DO BACKUP
###############################################################################

generate_metadata() {
    log "📊 Gerando metadata do backup..."

    cat > "${CURRENT_BACKUP_DIR}/metadata.json" <<EOF
{
  "backup_type": "${BACKUP_TYPE}",
  "timestamp": "${TIMESTAMP}",
  "date": "$(date -Iseconds)",
  "hostname": "$(hostname)",
  "git_commit": "$(git rev-parse HEAD 2>/dev/null || echo 'unknown')",
  "git_branch": "$(git branch --show-current 2>/dev/null || echo 'unknown')",
  "docker_version": "$(docker version --format '{{.Server.Version}}' 2>/dev/null || echo 'unknown')",
  "size_bytes": $(du -sb "${CURRENT_BACKUP_DIR}" | cut -f1)
}
EOF

    success "Metadata gerado"
}

###############################################################################
# 7. COMPACTAR BACKUP
###############################################################################

compress_backup() {
    log "🗜️  Compactando backup..."

    local backup_archive="${BACKUP_DIR}/${BACKUP_TYPE}_${TIMESTAMP}.tar.gz"

    tar czf "${backup_archive}" -C "${BACKUP_DIR}" "$(basename ${CURRENT_BACKUP_DIR})"

    local archive_size=$(du -h "${backup_archive}" | cut -f1)
    success "Backup compactado: ${backup_archive} (${archive_size})"

    # Remover diretório temporário
    rm -rf "${CURRENT_BACKUP_DIR}"

    echo "${backup_archive}"
}

###############################################################################
# 8. UPLOAD PARA AZURE (OPCIONAL)
###############################################################################

upload_to_azure() {
    local backup_file="$1"

    if [ "${AZURE_UPLOAD}" = "true" ] && [ -n "${AZURE_STORAGE_ACCOUNT}" ]; then
        log "☁️  Fazendo upload para Azure Storage..."

        az storage blob upload \
            --account-name "${AZURE_STORAGE_ACCOUNT}" \
            --container-name "${AZURE_CONTAINER}" \
            --file "${backup_file}" \
            --name "$(basename ${backup_file})" \
            --auth-mode key

        success "Upload para Azure concluído"
    else
        warning "Upload para Azure desabilitado ou não configurado"
    fi
}

###############################################################################
# 9. LIMPAR BACKUPS ANTIGOS
###############################################################################

cleanup_old_backups() {
    log "🧹 Limpando backups antigos (>${RETENTION_DAYS} dias)..."

    find "${BACKUP_DIR}" -name "*.tar.gz" -type f -mtime +${RETENTION_DAYS} -delete

    success "Backups antigos removidos"
}

###############################################################################
# 10. EXECUTAR BACKUP
###############################################################################

main() {
    log "==============================================="
    log "  BACKUP AUTOMÁTICO - PROJETO DOVER"
    log "==============================================="

    # Executar backups
    backup_containers
    backup_volumes
    backup_databases
    backup_code
    backup_logs
    generate_metadata

    # Compactar
    local backup_file=$(compress_backup)

    # Upload para Azure
    upload_to_azure "${backup_file}"

    # Limpar antigos
    cleanup_old_backups

    # Registrar no banco de dados MongoDB
    if command -v mongosh &> /dev/null || command -v mongo &> /dev/null; then
        log "📝 Registrando backup no MongoDB..."

        local mongo_cmd="mongosh"
        command -v mongosh &> /dev/null || mongo_cmd="mongo"

        local file_size=$(stat -c%s "${backup_file}" 2>/dev/null || echo "0")
        local git_commit=$(git rev-parse HEAD 2>/dev/null || echo "unknown")
        local git_branch=$(git branch --show-current 2>/dev/null || echo "unknown")

        docker exec dover-backup-db ${mongo_cmd} backups --eval "
        db.backup_history.insertOne({
            backup_id: '${BACKUP_TYPE}_${TIMESTAMP}',
            backup_type: '${BACKUP_TYPE}',
            status: 'success',
            size_bytes: NumberLong(${file_size}),
            files: [],
            azure_uploaded: ${AZURE_UPLOAD},
            git_commit: '${git_commit}',
            git_branch: '${git_branch}',
            created_at: new Date(),
            duration_seconds: 0
        })
        " 2>/dev/null || warning "Falha ao registrar no MongoDB (não crítico)"
    fi

    log "==============================================="
    success "BACKUP CONCLUÍDO COM SUCESSO!"
    log "Arquivo: ${backup_file}"
    log "==============================================="
}

# Executar
main

exit 0
