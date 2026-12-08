# Dockerfile para Jenkins Server com Docker e Azure CLI
FROM jenkins/jenkins:lts-jdk17

# Mudar para root para instalações
USER root

# Instalar dependências
RUN apt-get update && apt-get install -y \
    apt-transport-https \
    ca-certificates \
    curl \
    gnupg \
    lsb-release \
    python3 \
    python3-pip \
    git \
    && rm -rf /var/lib/apt/lists/*

# Instalar Docker CLI
RUN curl -fsSL https://download.docker.com/linux/debian/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg \
    && echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/debian \
    $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null \
    && apt-get update \
    && apt-get install -y docker-ce-cli \
    && rm -rf /var/lib/apt/lists/*

# Instalar Azure CLI
RUN curl -sL https://aka.ms/InstallAzureCLIDeb | bash

# Instalar Docker Compose
RUN curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose \
    && chmod +x /usr/local/bin/docker-compose

# Adicionar jenkins ao grupo docker
RUN groupadd -f docker && usermod -aG docker jenkins

# Criar diretórios para backups
RUN mkdir -p /var/jenkins_home/backups /var/jenkins_home/scripts

# Voltar para usuário jenkins
USER jenkins

# Instalar plugins essenciais do Jenkins
RUN jenkins-plugin-cli --plugins \
    git \
    workflow-aggregator \
    docker-workflow \
    blueocean \
    credentials-binding \
    azure-credentials \
    pipeline-utility-steps \
    timestamper \
    ws-cleanup \
    ansicolor

# Expor porta do Jenkins
EXPOSE 8080 50000

# Definir volume para persistência
VOLUME /var/jenkins_home
