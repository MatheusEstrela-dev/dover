# 🚀 Status do Jenkins - Projeto Dover

## ✅ Serviços em Execução

### Jenkins Server
- **Container**: `dover-jenkins`
- **Status**: ✅ Rodando
- **Porta Web**: http://localhost:8080
- **Porta Agentes**: 50000
- **Acesso**: Abra o navegador em `http://localhost:8080`

### MongoDB (Backup Database)
- **Container**: `dover-backup-db`
- **Status**: ✅ Rodando
- **Porta**: 27018 (alterada para evitar conflito)
- **Database**: backups
- **Usuário**: admin (configurar senha no .env)

### Backup Service
- **Container**: `dover-backup`
- **Status**: ⚠️ Verificando logs
- **Função**: Backup automático agendado

## 📋 Próximos Passos

### 1. Acessar Jenkins
```
http://localhost:8080
```

### 2. Obter Senha Inicial (se necessário)
```powershell
docker exec dover-jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

**Nota**: Se o arquivo não existir, o Jenkins já foi configurado anteriormente. Use suas credenciais existentes.

### 3. Configurar Credenciais no Jenkins

Após fazer login, configure as credenciais:

1. **Manage Jenkins** → **Credentials** → **Add Credentials**
2. Adicione:
   - Azure Service Principal
   - Azure Container Registry
   - Docker Hub (se necessário)
   - GitHub (se necessário)

### 4. Criar Pipeline

1. **New Item** → **Pipeline**
2. Configure o pipeline usando o arquivo `Jenkinsfile` do projeto

## 🔧 Comandos Úteis

### Ver logs do Jenkins
```powershell
docker logs dover-jenkins -f
```

### Reiniciar serviços
```powershell
cd jenkins
docker-compose restart
```

### Parar serviços
```powershell
cd jenkins
docker-compose down
```

### Iniciar serviços
```powershell
cd jenkins
docker-compose up -d
```

### Ver status de todos os containers
```powershell
docker ps --filter "name=dover"
```

## 📝 Configuração

### Arquivo .env
Edite o arquivo `.env` na pasta `jenkins/` com suas credenciais:
- Azure Storage
- Azure Service Principal
- Azure Container Registry
- MongoDB credentials

## 🐛 Troubleshooting

### Porta 8080 já em uso
```powershell
# Verificar o que está usando a porta
netstat -ano | findstr :8080

# Alterar porta no docker-compose.yml
ports:
  - "8081:8080"  # Use 8081 em vez de 8080
```

### MongoDB não inicia
- Verifique se a porta 27017 está livre
- A porta foi alterada para 27018 para evitar conflito

### Backup Service com erro
- Verifique as credenciais do Azure Storage no `.env`
- Verifique os logs: `docker logs dover-backup`

## 📚 Documentação Completa

Veja `JENKINS_CI_CD_SETUP.md` na raiz do projeto para documentação completa.






