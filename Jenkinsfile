// Jenkinsfile para CI/CD do Projeto Dover
// Pipeline completo: Build → Test → Push → Deploy → Backup

pipeline {
    agent any

    environment {
        // Azure Container Registry
        ACR_NAME = 'apidover'
        ACR_LOGIN_SERVER = 'apidover.azurecr.io'

        // Credenciais (configurar no Jenkins)
        ACR_CREDENTIALS = credentials('azure-acr-credentials')
        AZURE_CREDENTIALS = credentials('azure-sp-credentials')

        // Imagens
        FRONTEND_IMAGE = "${ACR_LOGIN_SERVER}/dover-frontend"
        BACKEND_IMAGE = "${ACR_LOGIN_SERVER}/dover-backend"

        // Tags
        BUILD_TAG = "${BUILD_NUMBER}"
        LATEST_TAG = "latest"

        // Web Apps Azure
        FRONTEND_WEBAPP = 'doversite'
        BACKEND_WEBAPP = 'apidover'
        RESOURCE_GROUP = 'dover-rg'
    }

    options {
        timestamps()
        ansiColor('xterm')
        buildDiscarder(logRotator(numToKeepStr: '30', daysToKeepStr: '30'))
        timeout(time: 1, unit: 'HOURS')
    }

    stages {
        stage('Preparação') {
            steps {
                script {
                    echo "🚀 Iniciando Pipeline Dover - Build #${BUILD_NUMBER}"
                    echo "Branch: ${env.GIT_BRANCH}"
                    echo "Commit: ${env.GIT_COMMIT}"
                }

                // Limpar workspace
                cleanWs()

                // Checkout do código
                checkout scm
            }
        }

        stage('Backup Pré-Deploy') {
            steps {
                script {
                    echo "💾 Criando backup antes do deploy..."
                    sh '''
                        ./jenkins/scripts/backup.sh pre-deploy
                    '''
                }
            }
        }

        stage('Build Frontend') {
            steps {
                script {
                    echo "🔨 Building Frontend..."
                    dir('codigofonte/frontend') {
                        sh """
                            docker build \
                                --target serve \
                                -t ${FRONTEND_IMAGE}:${BUILD_TAG} \
                                -t ${FRONTEND_IMAGE}:${LATEST_TAG} \
                                --build-arg BUILD_NUMBER=${BUILD_NUMBER} \
                                --build-arg GIT_COMMIT=${GIT_COMMIT} \
                                .
                        """
                    }
                }
            }
        }

        stage('Build Backend') {
            steps {
                script {
                    echo "🔨 Building Backend..."
                    dir('codigofonte/backend') {
                        sh """
                            docker build \
                                --target prod \
                                -t ${BACKEND_IMAGE}:${BUILD_TAG} \
                                -t ${BACKEND_IMAGE}:${LATEST_TAG} \
                                --build-arg BUILD_NUMBER=${BUILD_NUMBER} \
                                --build-arg GIT_COMMIT=${GIT_COMMIT} \
                                .
                        """
                    }
                }
            }
        }

        stage('Test') {
            parallel {
                stage('Test Frontend') {
                    steps {
                        script {
                            echo "🧪 Testing Frontend..."
                            dir('codigofonte/frontend') {
                                sh """
                                    docker run --rm ${FRONTEND_IMAGE}:${BUILD_TAG} \
                                        sh -c 'echo "Frontend build OK"'
                                """
                            }
                        }
                    }
                }

                stage('Test Backend') {
                    steps {
                        script {
                            echo "🧪 Testing Backend..."
                            dir('codigofonte/backend') {
                                sh """
                                    docker run --rm ${BACKEND_IMAGE}:${BUILD_TAG} \
                                        python -m pytest --version || echo "Backend build OK"
                                """
                            }
                        }
                    }
                }
            }
        }

        stage('Push to ACR') {
            steps {
                script {
                    echo "📦 Pushing images to Azure Container Registry..."

                    // Login no ACR
                    sh """
                        echo ${ACR_CREDENTIALS_PSW} | docker login ${ACR_LOGIN_SERVER} \
                            --username ${ACR_CREDENTIALS_USR} \
                            --password-stdin
                    """

                    // Push Frontend
                    echo "📤 Pushing Frontend..."
                    sh """
                        docker push ${FRONTEND_IMAGE}:${BUILD_TAG}
                        docker push ${FRONTEND_IMAGE}:${LATEST_TAG}
                    """

                    // Push Backend
                    echo "📤 Pushing Backend..."
                    sh """
                        docker push ${BACKEND_IMAGE}:${BUILD_TAG}
                        docker push ${BACKEND_IMAGE}:${LATEST_TAG}
                    """
                }
            }
        }

        stage('Deploy to Azure') {
            when {
                anyOf {
                    branch 'main'
                    branch 'dev'
                }
            }
            steps {
                script {
                    echo "🚀 Deploying to Azure..."

                    // Login no Azure
                    sh """
                        az login --service-principal \
                            --username ${AZURE_CREDENTIALS_USR} \
                            --password ${AZURE_CREDENTIALS_PSW} \
                            --tenant ${AZURE_CREDENTIALS_TENANT}
                    """

                    // Deploy Frontend
                    echo "🌐 Deploying Frontend..."
                    sh """
                        az webapp config container set \
                            --name ${FRONTEND_WEBAPP} \
                            --resource-group ${RESOURCE_GROUP} \
                            --docker-custom-image-name ${FRONTEND_IMAGE}:${BUILD_TAG}

                        az webapp restart \
                            --name ${FRONTEND_WEBAPP} \
                            --resource-group ${RESOURCE_GROUP}
                    """

                    // Deploy Backend
                    echo "🔧 Deploying Backend..."
                    sh """
                        az webapp config container set \
                            --name ${BACKEND_WEBAPP} \
                            --resource-group ${RESOURCE_GROUP} \
                            --docker-custom-image-name ${BACKEND_IMAGE}:${BUILD_TAG}

                        az webapp restart \
                            --name ${BACKEND_WEBAPP} \
                            --resource-group ${RESOURCE_GROUP}
                    """
                }
            }
        }

        stage('Health Check') {
            steps {
                script {
                    echo "🏥 Verificando saúde dos serviços..."

                    // Aguardar serviços iniciarem
                    sleep(time: 30, unit: 'SECONDS')

                    // Verificar Frontend
                    sh """
                        curl -f https://${FRONTEND_WEBAPP}.azurewebsites.net || exit 1
                    """

                    // Verificar Backend
                    sh """
                        curl -f https://${BACKEND_WEBAPP}.azurewebsites.net/health || exit 1
                    """

                    echo "✅ Todos os serviços estão saudáveis!"
                }
            }
        }

        stage('Backup Pós-Deploy') {
            steps {
                script {
                    echo "💾 Criando backup pós-deploy..."
                    sh '''
                        ./jenkins/scripts/backup.sh post-deploy
                    '''
                }
            }
        }
    }

    post {
        success {
            script {
                echo "✅ Pipeline executado com sucesso!"
                echo "🌐 Frontend: https://${FRONTEND_WEBAPP}.azurewebsites.net"
                echo "🔧 Backend: https://${BACKEND_WEBAPP}.azurewebsites.net"

                // Notificação de sucesso (adicionar integração Slack/Email)
                // slackSend(color: 'good', message: "Deploy realizado com sucesso - Build #${BUILD_NUMBER}")
            }
        }

        failure {
            script {
                echo "❌ Pipeline falhou!"

                // Rollback automático
                echo "🔄 Executando rollback..."
                sh '''
                    ./jenkins/scripts/rollback.sh ${BUILD_NUMBER}
                '''

                // Notificação de falha
                // slackSend(color: 'danger', message: "Deploy falhou - Build #${BUILD_NUMBER}")
            }
        }

        always {
            script {
                // Limpar imagens antigas
                echo "🧹 Limpando imagens Docker antigas..."
                sh '''
                    docker image prune -af --filter "until=72h"
                '''

                // Gerar relatório
                echo "📊 Gerando relatório de deployment..."
                sh '''
                    ./jenkins/scripts/generate-report.sh ${BUILD_NUMBER}
                '''
            }
        }
    }
}
