-- Database para armazenar histórico de backups
CREATE TABLE IF NOT EXISTS backup_history (
    id SERIAL PRIMARY KEY,
    backup_type VARCHAR(50) NOT NULL,
    timestamp VARCHAR(50) NOT NULL,
    file_path TEXT NOT NULL,
    size_bytes BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    azure_uploaded BOOLEAN DEFAULT FALSE,
    restore_tested BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_backup_timestamp ON backup_history(timestamp DESC);
CREATE INDEX idx_backup_type ON backup_history(backup_type);

-- Tabela de deployments
CREATE TABLE IF NOT EXISTS deployment_history (
    id SERIAL PRIMARY KEY,
    build_number INTEGER NOT NULL,
    git_commit VARCHAR(40),
    git_branch VARCHAR(100),
    deploy_type VARCHAR(50),
    status VARCHAR(20),
    frontend_image TEXT,
    backend_image TEXT,
    deployed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deployed_by VARCHAR(100),
    rollback_from INTEGER
);

CREATE INDEX idx_deployment_build ON deployment_history(build_number DESC);
CREATE INDEX idx_deployment_status ON deployment_history(status);

-- Views úteis
CREATE OR REPLACE VIEW latest_backups AS
SELECT
    backup_type,
    MAX(timestamp) as latest_timestamp,
    file_path,
    size_bytes,
    azure_uploaded
FROM backup_history
GROUP BY backup_type, file_path, size_bytes, azure_uploaded
ORDER BY latest_timestamp DESC;

CREATE OR REPLACE VIEW deployment_summary AS
SELECT
    build_number,
    git_branch,
    status,
    deployed_at,
    deployed_by,
    CASE WHEN rollback_from IS NOT NULL THEN 'ROLLBACK' ELSE 'NORMAL' END as type
FROM deployment_history
ORDER BY deployed_at DESC
LIMIT 100;
