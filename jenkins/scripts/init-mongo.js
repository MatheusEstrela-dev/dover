// ============================================================================
// MongoDB Initialization Script - Dover Jenkins CI/CD
// ============================================================================
// Este script cria o banco de dados, usuário e coleções para backup metadata
// ============================================================================

// Conectar no banco de dados de backups
db = db.getSiblingDB('backups');

// Criar usuário para a aplicação
db.createUser({
  user: 'backup_user',
  pwd: process.env.MONGO_BACKUP_PASSWORD || 'changeme',
  roles: [
    {
      role: 'readWrite',
      db: 'backups'
    }
  ]
});

print('✅ Usuário backup_user criado com sucesso');

// ============================================================================
// Coleção: backup_history
// ============================================================================
// Armazena histórico de todos os backups realizados
db.createCollection('backup_history', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['backup_id', 'backup_type', 'status', 'created_at'],
      properties: {
        backup_id: {
          bsonType: 'string',
          description: 'ID único do backup (formato: tipo_YYYYMMDD_HHMMSS)'
        },
        backup_type: {
          enum: ['scheduled', 'pre-deploy', 'post-deploy'],
          description: 'Tipo do backup'
        },
        status: {
          enum: ['success', 'failed', 'in_progress'],
          description: 'Status do backup'
        },
        size_bytes: {
          bsonType: 'long',
          description: 'Tamanho total do backup em bytes'
        },
        files: {
          bsonType: 'array',
          description: 'Lista de arquivos no backup',
          items: {
            bsonType: 'object',
            properties: {
              name: { bsonType: 'string' },
              size: { bsonType: 'long' },
              path: { bsonType: 'string' }
            }
          }
        },
        azure_uploaded: {
          bsonType: 'bool',
          description: 'Se foi enviado para Azure Blob Storage'
        },
        azure_url: {
          bsonType: 'string',
          description: 'URL do backup no Azure'
        },
        git_commit: {
          bsonType: 'string',
          description: 'Hash do commit Git no momento do backup'
        },
        git_branch: {
          bsonType: 'string',
          description: 'Branch Git no momento do backup'
        },
        created_at: {
          bsonType: 'date',
          description: 'Data e hora de criação do backup'
        },
        duration_seconds: {
          bsonType: 'int',
          description: 'Duração do backup em segundos'
        },
        error_message: {
          bsonType: 'string',
          description: 'Mensagem de erro (se status = failed)'
        }
      }
    }
  }
});

print('✅ Coleção backup_history criada');

// Criar índices para backup_history
db.backup_history.createIndex({ backup_id: 1 }, { unique: true });
db.backup_history.createIndex({ backup_type: 1 });
db.backup_history.createIndex({ created_at: -1 });
db.backup_history.createIndex({ status: 1 });
db.backup_history.createIndex({ git_commit: 1 });

print('✅ Índices de backup_history criados');

// ============================================================================
// Coleção: deployment_history
// ============================================================================
// Armazena histórico de deployments
db.createCollection('deployment_history', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['deployment_id', 'environment', 'status', 'started_at'],
      properties: {
        deployment_id: {
          bsonType: 'string',
          description: 'ID único do deployment'
        },
        build_number: {
          bsonType: 'int',
          description: 'Número do build no Jenkins'
        },
        environment: {
          enum: ['dev', 'staging', 'production'],
          description: 'Ambiente de deploy'
        },
        status: {
          enum: ['success', 'failed', 'rollback', 'in_progress'],
          description: 'Status do deployment'
        },
        services: {
          bsonType: 'array',
          description: 'Serviços deployados',
          items: {
            bsonType: 'object',
            properties: {
              name: { bsonType: 'string' },
              image: { bsonType: 'string' },
              tag: { bsonType: 'string' },
              status: { bsonType: 'string' }
            }
          }
        },
        git_commit: {
          bsonType: 'string',
          description: 'Hash do commit deployado'
        },
        git_branch: {
          bsonType: 'string',
          description: 'Branch deployada'
        },
        git_author: {
          bsonType: 'string',
          description: 'Autor do commit'
        },
        git_message: {
          bsonType: 'string',
          description: 'Mensagem do commit'
        },
        started_at: {
          bsonType: 'date',
          description: 'Início do deployment'
        },
        completed_at: {
          bsonType: 'date',
          description: 'Fim do deployment'
        },
        duration_seconds: {
          bsonType: 'int',
          description: 'Duração do deployment em segundos'
        },
        triggered_by: {
          bsonType: 'string',
          description: 'Usuário que iniciou o deployment'
        },
        backup_pre_deploy: {
          bsonType: 'string',
          description: 'ID do backup pré-deploy'
        },
        backup_post_deploy: {
          bsonType: 'string',
          description: 'ID do backup pós-deploy'
        },
        rollback_from: {
          bsonType: 'string',
          description: 'ID do deployment que foi revertido'
        },
        health_checks: {
          bsonType: 'object',
          description: 'Resultados dos health checks',
          properties: {
            frontend: { bsonType: 'bool' },
            backend: { bsonType: 'bool' },
            database: { bsonType: 'bool' }
          }
        },
        error_message: {
          bsonType: 'string',
          description: 'Mensagem de erro (se status = failed)'
        }
      }
    }
  }
});

print('✅ Coleção deployment_history criada');

// Criar índices para deployment_history
db.deployment_history.createIndex({ deployment_id: 1 }, { unique: true });
db.deployment_history.createIndex({ build_number: 1 });
db.deployment_history.createIndex({ environment: 1 });
db.deployment_history.createIndex({ status: 1 });
db.deployment_history.createIndex({ started_at: -1 });
db.deployment_history.createIndex({ git_commit: 1 });
db.deployment_history.createIndex({ git_branch: 1 });

print('✅ Índices de deployment_history criados');

// ============================================================================
// Coleção: metrics
// ============================================================================
// Armazena métricas do sistema
db.createCollection('metrics', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['metric_type', 'timestamp'],
      properties: {
        metric_type: {
          enum: ['backup_size', 'deployment_duration', 'build_duration', 'health_check'],
          description: 'Tipo de métrica'
        },
        value: {
          bsonType: 'double',
          description: 'Valor da métrica'
        },
        unit: {
          bsonType: 'string',
          description: 'Unidade (bytes, seconds, etc)'
        },
        timestamp: {
          bsonType: 'date',
          description: 'Timestamp da métrica'
        },
        labels: {
          bsonType: 'object',
          description: 'Labels adicionais (service, environment, etc)'
        }
      }
    }
  }
});

print('✅ Coleção metrics criada');

// Criar índices para metrics
db.metrics.createIndex({ metric_type: 1 });
db.metrics.createIndex({ timestamp: -1 });
db.metrics.createIndex({ 'labels.service': 1 });

print('✅ Índices de metrics criados');

// ============================================================================
// Inserir dados de exemplo (opcional)
// ============================================================================
db.backup_history.insertOne({
  backup_id: 'init_' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0],
  backup_type: 'scheduled',
  status: 'success',
  size_bytes: NumberLong(0),
  files: [],
  azure_uploaded: false,
  git_commit: 'initial',
  git_branch: 'main',
  created_at: new Date(),
  duration_seconds: 0
});

print('✅ Documento de exemplo inserido em backup_history');

// ============================================================================
// Estatísticas finais
// ============================================================================
print('\n📊 Estatísticas do banco de dados:');
print('Total de coleções: ' + db.getCollectionNames().length);
print('Coleções: ' + db.getCollectionNames().join(', '));

print('\n✅ Inicialização do MongoDB concluída com sucesso!');
print('🔐 Usuário: backup_user');
print('📂 Database: backups');
print('📋 Coleções: backup_history, deployment_history, metrics');
