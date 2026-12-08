# Arquitetura da Solução

A arquitetura da solução define como o sistema ERP é estruturado em termos de componentes tecnológicos, camadas de software e ambiente de execução. Abaixo está um resumo visual e conceitual dos principais elementos que compõem a stack do sistema.

![Arquitetura da Solução](img/stack.png)<br>
<br>
![Arquitetura da Solução](img/mermaid.png)<br>
<br>

### Arquitetura docker e libs

![Diagrama Dover](img/arquitetura_2.png)


### Arquitetura Jenkins CI / CD

Integracao com as credencias Github, Docker e Azure, para um melhor aproveitamento dos versionamentos do CodigoFonte e Deploy em nvuvem, otimizando nosso trabalho e tempo de desenvolvimento

![Jenkins](img/jenkins.jpg)

### Arquitetura Cloud

A arquitetura de solucao de deploy, fica por conta do Azure em Cloud com ACR Repositorio de Containers, App Service para a API e WEB, Cosmo MongoDB de Banco de Dados
![image](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-2-e4-infra-t2-dover/blob/dev/docs/img/arqAZURE_.png)



## Diagrama de Classes

O diagrama de classes representa a estrutura lógica do sistema Dover ERP, descrevendo suas principais entidades, atributos e relacionamentos. Ele foi elaborado a partir do modelo de dados utilizado no MongoDB e reflete a organização das informações de usuários, pedidos, itens de pedido e endereços, além da documentação do modelo legado de pedidos.

![Diagramaclases](img/Diagramaclasses.png)

## Documentação do Banco de Dados MongoDB

Este documento descreve a estrutura e o esquema do banco de dados não relacional utilizado por nosso projeto, baseado em MongoDB. O MongoDB é um banco de dados NoSQL que armazena dados em documentos JSON (ou BSON, internamente), permitindo uma estrutura flexível e escalável para armazenar e consultar dados.

## Esquema do Banco de Dados

---

## 🧾 Coleção: pedidos
Armazena informações sobre pedidos realizados pelos usuários.

### Estrutura do Documento
```json
{
  "_id": "ObjectId('68ca0416796a7e39e20613aa')",
  "dataPedido": "2025-09-10T12:00:00.000Z",
  "enderecoEntrega": {
    "cep": "33010-000",
    "cidade": "Ribeirão das Neves",
    "estado": "MG",
    "rua": "Rua Central"
  },
  "idUsuario": "ObjectId('68ca0416796a7e39e20613ee')",
  "itens": [
    {
      "nomeProduto": "Ração Premium",
      "precoUnitario": 89.90,
      "quantidade": 1
    }
  ],
  "numeroPedido": "PED12345",
  "status": "concluído",
  "valorTotal": 89.90
}
```

### Descrição dos Campos
- `_id`: ObjectId  
- `dataPedido`: ISODate  
- `enderecoEntrega`: objeto com cep, cidade, estado e rua  
- `idUsuario`: ObjectId do usuário que fez o pedido  
- `itens`: lista de produtos (nomeProduto, precoUnitario, quantidade)  
- `numeroPedido`: string (único)  
- `status`: string (“pendente”, “em andamento”, “concluído”, etc.)  
- `valorTotal`: number  

### Índices recomendados
- `numeroPedido`: 1 (unique)  
- `idUsuario`: 1  
- `dataPedido`: -1  

---

## 📦 Coleção: orders
Versão mais completa dos pedidos, com timestamps e compatibilidade total com o backend.

### Estrutura do Documento
```json
{
  "_id": "ObjectId('68ca0416796a7e39e20614ab')",
  "created_at": "2025-09-17T00:43:02.528Z",
  "updated_at": "2025-09-17T00:43:02.528Z",
  "dataPedido": null,
  "enderecoEntrega": {
    "cep": "33010-000",
    "cidade": "Ribeirão das Neves",
    "estado": "MG",
    "rua": "Rua Central"
  },
  "user_id": "ObjectId('68ca0416796a7e39e20613ee')",
  "numeroPedido": "ORD0001",
  "status": "pendente",
  "valorTotal": 150.00,
  "total_amount": 150.00,
  "products": [
    {
      "produto": "Shampoo Pet",
      "preco": 50.00,
      "quantidade": 3
    }
  ]
}
```

### Descrição dos Campos
- `_id`: ObjectId  
- `created_at`, `updated_at`: ISODate  
- `user_id`: ObjectId (referência para users)  
- `numeroPedido`: string  
- `status`: string (“pendente”, “enviado”, “entregue”, etc.)  
- `valorTotal`, `total_amount`: number  
- `products`: lista de produtos  

### Índices recomendados
- `user_id`: 1  
- `status`: 1  
- `created_at`: -1  

---

## 🛍️ Coleção: products
Armazena informações dos produtos disponíveis.

### Estrutura do Documento
```json
{
  "_id": "ObjectId('68ca0416796a7e39e20615ff')",
  "category": "Higiene",
  "name": "Shampoo Pet",
  "description": "Shampoo neutro para cães e gatos",
  "price": 50.00,
  "stock": 30,
  "created_at": "2025-09-10T12:00:00.000Z",
  "updated_at": "2025-09-10T12:00:00.000Z"
}
```

### Descrição dos Campos
- `_id`: ObjectId  
- `category`: string  
- `name`: string  
- `description`: string  
- `price`: number  
- `stock`: integer  
- `created_at`, `updated_at`: ISODate  

### Índices recomendados
- `category`: 1  
- `name`: 1 (unique)  
- `created_at`: -1  

---

## 🏬 Coleção: stores
Registra dados das lojas cadastradas.

### Estrutura do Documento
```json
{
  "_id": "ObjectId('68ca0416796a7e39e2061620')",
  "name": "Love Pet Ribeirão",
  "cep": "33010-000",
  "cidade": "Ribeirão das Neves",
  "estado": "MG",
  "rua": "Rua Central",
  "numero": "123",
  "created_at": "2025-09-17T00:43:02.528Z",
  "updated_at": "2025-09-17T00:43:02.528Z"
}
```

### Descrição dos Campos
- `_id`: ObjectId  
- `name`: string  
- `cep`: string  
- `cidade`, `estado`, `rua`, `numero`: strings  
- `created_at`, `updated_at`: ISODate  

### Índices recomendados
- `name`: 1 (unique)  
- `cidade`: 1  
- `created_at`: -1  

---

## 👤 Coleção: users
Armazena as informações dos usuários do sistema.

### Estrutura do Documento
```json
{
  "_id": "ObjectId('68ca0416796a7e39e20613ee')",
  "name": "Cliente Teste",
  "email": "cliente@teste.com",
  "age": 30,
  "created_at": "2025-09-17T00:43:02.528Z",
  "updated_at": "2025-09-17T00:43:02.528Z",
  "username": "cliente",
  "password": null,
  "hashed_password": "<bcrypt>",
  "role": "user",
  "is_active": true
}
```

### Descrição dos Campos
- `_id`: ObjectId  
- `name`: string  
- `email`: string (único)  
- `username`: string (único, opcional)  
- `age`: number  
- `hashed_password`: string  
- `role`: "admin" | "user"  
- `is_active`: boolean  
- `created_at`, `updated_at`: ISODate  

### Índices recomendados
- `email`: 1 (unique)  
- `username`: 1 (unique, se aplicável)  
- `created_at`: -1  

---

### Boas Práticas

Validação de Dados: Implementar validação de esquema e restrições na aplicação para garantir a consistência dos dados.

Monitoramento e Logs: Utilize ferramentas de monitoramento e logging para acompanhar a saúde do banco de dados e diagnosticar problemas.

Escalabilidade: Considere estratégias de sharding e replicação para lidar com crescimento do banco de dados e alta disponibilidade.

### Material de Apoio da Etapa

Na etapa 2, em máterial de apoio, estão disponíveis vídeos com a configuração do mongo.db e a utilização com Bson no C#

## Tecnologias Utilizadas

O Projeto Dover utiliza o MongoDB como banco de dados NoSQL, permitindo flexibilidade na modelagem e agilidade no armazenamento de documentos. O back-end é desenvolvido em FastAPI (Python), oferecendo alto desempenho e suporte a APIs REST e GraphQL, com autenticação baseada em JWT para garantir segurança. O front-end é implementado em React, possibilitando interfaces dinâmicas e responsivas. Para padronizar o ambiente e facilitar o deploy, todo o sistema é conteinerizado com Docker e gerenciado via Docker Compose. Além disso, são aplicados logs e monitoramento básicos para acompanhamento do funcionamento da aplicação.

## Hospedagem

O Dover ERP está hospedado na plataforma Microsoft Azure, utilizando o serviço Azure App Service, voltado à implantação e gerenciamento de aplicações web de forma simplificada e escalável.

Link da aplicação [clique aqui](https://doversite.azurewebsites.net/)

## Qualidade de Software

Conceituar qualidade é desafiante, mas ela pode ser entendida como um método gerencial que, por meio de processos organizacionais, busca garantir um produto final que satisfaça as expectativas dos stakeholders. No contexto de desenvolvimento de software, a qualidade refere-se a um conjunto de características que precisam ser atendidas para que o produto satisfaça as necessidades dos usuários. Esse nível de satisfação não é alcançado espontaneamente, mas construído continuamente. Assim, a qualidade do produto está intimamente ligada ao processo de desenvolvimento.

A norma ISO/IEC 25010 define **oito características** principais de qualidade para produtos de software, cada uma subdividida em múltiplas subcaracterísticas :contentReference[oaicite:1]{index=1}.

### 1. Características e subcaracterísticas selecionadas

Para o nosso projeto ERP, escolhemos como base de qualidade as seguintes subcaracterísticas:

- **Adequação Funcional (Functional Appropriateness)**
- **Correção Funcional (Functional Correctness)**
- **Completude Funcional (Functional Completeness)**

- **Disponibilidade (Availability)**
- **Tolerância a Falhas (Fault Tolerance)**
- **Recuperabilidade (Recoverability)**

- **Comportamento Temporal (Time‑Behavior)**
- **Utilização de Recursos (Resource Utilization)**

- **Aprendizagem (Learnability)**
- **Proteção contra Erros do Usuário (User Error Protection)**
- **Reconhecimento de Adequação (Appropriateness Recognizability)**
- **Operacionalidade (Operability)**
- **Acessibilidade (Accessibility)**

- **Testabilidade (Testability)**
- **Modificabilidade (Modifiability)**
- **Reusabilidade (Reusability)**

- **Confidencialidade (Confidentiality)**
- **Integridade (Integrity)**
- **Autenticidade (Authenticity)**
- **Prestação de Contas (Accountability)**

Essas subcaracterísticas são extraídas da nomenclatura oficial da norma :contentReference[oaicite:2]{index=2}.

### 2. Justificativa da escolha

Adequação, Correção e Completude Funcionais
O ERP Dover foi projetado para abranger funções críticas de gestão — como cadastro de usuários, controle de estoque, registro de pedidos e autenticação segura. A escolha do FastAPI garante forte tipagem e validação via Pydantic, o que assegura correção na entrada e saída de dados. O uso de GraphQL permite consultas mais completas e adequadas às necessidades de cada cliente (web/mobile), garantindo que os requisitos funcionais sejam implementados de forma íntegra.

Disponibilidade, Tolerância a Falhas e Recuperabilidade
O sistema está conteinerizado em Docker Compose, o que facilita isolar serviços (backend, frontend, banco) e reiniciá-los automaticamente em caso de falha. O banco MongoDB utiliza volume persistente, garantindo recuperação de dados em reinícios. Além disso, estão configurados healthchecks e suporte a logs para monitoramento. Isso reduz o risco de indisponibilidade e facilita retomada rápida em cenários de falha.

Comportamento Temporal e Utilização de Recursos
A arquitetura assíncrona do FastAPI com Uvicorn garante boa performance sob altas cargas, respondendo a múltiplas requisições em paralelo. O MongoDB, ao ser orientado a documentos, reduz a necessidade de joins pesados, aumentando eficiência no acesso a dados de pedidos e produtos. Essa combinação assegura tempo de resposta adequado e boa utilização de recursos mesmo em cenários de volume transacional elevado.

Usabilidade (aprendizagem, proteção a erros, etc.)
O frontend em React (e mobile em React Native/Expo) oferece interfaces modernas e responsivas, com formulários validados e mensagens de erro claras. Isso facilita a curva de aprendizagem e protege o usuário de operações incorretas (ex.: cadastro duplicado). A centralização da lógica no GraphQL e a padronização de respostas simplificam o uso em múltiplos canais.

Manutenibilidade (testabilidade, modificabilidade, reusabilidade)
A aplicação segue uma estrutura modular (separação em pastas de auth, health, landing, models), com ODM Beanie para abstrair banco e permitir evolução do modelo de dados sem reescrita massiva. A documentação do schema GraphQL e os testes automatizados (test_api.py) contribuem para testabilidade. Além disso, a escolha por Docker favorece ambientes reprodutíveis, reduzindo o custo de manutenção e facilitando evolução contínua.

Segurança (confidencialidade, integridade, autenticidade, prestação de contas)
O backend utiliza JWT (python-jose) para autenticação, com senhas criptografadas via Passlib/bcrypt. Há segregação de papéis de usuário (RBAC) e uso de variáveis de ambiente para armazenar chaves e segredos, mantendo-os fora do código-fonte. O CORS está configurado para evitar acessos não autorizados de origens externas. Essas práticas asseguram confidencialidade dos dados, integridade nas transações e autenticidade dos acessos, além de fornecer trilhas de auditoria para prestação de contas.

### 3. Métricas para avaliação

| Subcaracterística                | Métrica proposta                                                                 |
| -------------------------------- | -------------------------------------------------------------------------------- |
| Adequação Funcional              | % de funcionalidades validadas com sucesso nos testes de aceitação               |
| Correção Funcional               | Número de erros detectados em funcionalidades críticas por 1000 transações       |
| Completude Funcional             | % de casos de uso implementados vs. esperados na especificação                   |
| Disponibilidade                  | Uptime (%), MTBF (Mean Time Between Failures), MTTR (Mean Time to Recover)       |
| Tolerância a Falhas              | % de transações que são automaticamente recuperadas após falhas simuladas        |
| Recuperabilidade                 | Tempo médio requerido para restaurar o sistema após falhas críticas              |
| Comportamento Temporal           | Tempo médio de resposta para operações padrão (ex.: <2 segundos)                 |
| Utilização de Recursos           | Média de CPU, memória e I/O por operação típica (em ambiente produtivo)          |
| Aprendizagem                     | Tempo médio para usuário realizar tarefas básicas sem auxílio (em horas)         |
| Proteção contra Erros do Usuário | Nº de falhas bloqueadas por validações antes de execução de ações críticas       |
| Reconhecimento de Adequação      | Tempo para identificar corretamente uma função nova ou desconhecida na interface |
| Operacionalidade                 | % de operações executadas sem instruções externas ou suporte técnico             |
| Acessibilidade                   | Cumprimento de padrões (ex.: WCAG) ou testes com usuários com deficiência        |
| Testabilidade                    | % de cobertura de testes automatizados (unit + integração)                       |
| Modificabilidade                 | Tempo médio para implementar mudanças pequenas (em dias)                         |
| Reusabilidade                    | Nº de módulos/componentes reutilizados em diferentes contextos                   |
| Confidencialidade                | Número de incidentes de acesso não autorizado detectados                         |
| Integridade                      | % de registros protegidos por mecanismos de verificação (hash, checksums)        |
| Autenticidade                    | % de logins com autenticação de dois fatores ativada                             |
| Prestação de Contas              | Capacidade de rastrear ações por usuário (log completo; auditoria)               |

---

### 4. Aplicação prática no projeto ERP

Seleção e priorização
As subcaracterísticas priorizam confiabilidade, segurança e usabilidade, pois são as que mais impactam os usuários finais e processos de negócio de um ERP. Por exemplo, disponibilidade contínua e integridade dos dados são indispensáveis para operações críticas como faturamento e controle de estoque.

Estabelecimento de metas
Foram definidos SLAs claros, como: tempo de resposta < 2 s, uptime ≥ 99,5 %, cobertura de testes ≥ 80 %, tempo de recuperação ≤ 1 h. Essas metas alinham-se tanto a práticas ágeis quanto às expectativas de confiabilidade de mercado.

Monitoramento contínuo
Serão usados dashboards de métricas (ex.: Prometheus + Grafana), auditoria de logs, testes automatizados (unitários e integração), além de coleta de feedback dos usuários para validar usabilidade e acessibilidade.

Ajustes iterativos
As métricas não são estáticas: serão avaliadas e ajustadas a cada sprint, acompanhando evolução do produto e maturidade da equipe. Isso garante que os indicadores reflitam a realidade do sistema e mantenham a qualidade alinhada às necessidades do negócio.

---
