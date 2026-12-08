# Documentação do Projeto de Trabalho em Equipe

Este é um exemplo de documento para a documentação das etapas e contribuição de cada membro. É importante salientar que todos os membros devem participar ativamente em todas as etapas e, nas etapas de desenvolvimento é impressindível que todos tenham atividades de desenvolvimento. <strong>Este arquivo deve refletir a execução das tarefas de cada aluno por etapa e estar em consonância com as ferramentas de gestão de tempo utilizadas pelo grupo, contando principalmente o tempo de início e termino de cada tarefa.</strong>

## Visão Geral

Este documento detalha as etapas e responsabilidades do trabalho em equipe para o desenvolvimento de um projeto. O projeto está dividido em cinco etapas principais, cada uma com suas respectivas tarefas e prazos. Cada membro da equipe é responsável por completar as tarefas atribuídas e colaborar com os demais para garantir o sucesso do projeto.

## Etapa 1: Levantamento

### Objetivo

Coletar e documentar todos os requisitos necessários para o desenvolvimento do projeto.

### Tarefas

- **Reunião com stakeholders**: Realizar reuniões com as partes interessadas para entender as necessidades e expectativas.
- **Levantamento de requisitos**: Documentar os requisitos funcionais e não funcionais do projeto.
- **Análise de viabilidade**: Avaliar a viabilidade técnica e econômica do projeto.

### Responsáveis

![trello](img/trello.png)

### Prazo

- **Data de conclusão**: 07-09-2025

---

## Etapa 2: Desenvolvimento Backend

### Objetivo

Desenvolver a lógica de negócio e os serviços de backend do projeto.

### Tarefas

- **Desenvolvimento da API**: Implementar as APIs necessárias para o funcionamento do sistema.  
- **Gestão de Banco de Dados**: Projetar e implementar o banco de dados.  
- **Testes Unitários**: Criar e executar testes unitários para garantir a qualidade do código backend.  

### Responsáveis

#### Matheus Costa  
- **RF-001**: Módulo de Cadastro e Gestão de Produtos (incluir, editar, excluir).  
- **RF-002**: Renderização via query do banco de dados (código, descrição, categoria, quantidade, localização).  

#### Yuji  
- **RF-005**: Exportação de relatórios de produtos em Excel.  

#### Matheus Estrela  
- **RF-006**: Sistema Login / Logout JWT.  
- **RF-007**: Middleware de usuário (carregar módulo/permissões), rotas e alternativas de usuários.  

#### Arthur  
- **RF-008**: Visualização de Dashboard com dados (BI), API.  

#### Naka  
- **RF-009**: Histórico de Pedidos (registro de transações), renderização via query do banco de dados.  
- **RF-011**: Integração com API de CEP.  

#### Brasil  
- **RF-013**: Endpoint de Health-check — o sistema deve expor um endpoint `/health` (ou similar) que retorne o estado dos componentes (DB, cache, serviços externos).  

### Funções Gerais

- **Desenvolvedor Backend**: Matheus Costa, Yuji, Matheus Estrela, Arthur, Naka, Brasil  
- **Engenheiro de Dados**: (definir responsável)

### Prazo

- **Data de conclusão**: 05-10-2025
---

## Etapa 3: Desenvolvimento Web

### Objetivo

Desenvolver a interface web do projeto, garantindo uma experiência de usuário eficaz e responsiva.

### Tarefas

- **Desenvolvimento Frontend**: Gabriel Naka e Yuji: Implementação do front-end da tela de pedidos, organização dos wireframes e documentação do projeto de interface.
Gabriel Brasil : Montagem das páginas de pedido e produtos, melhorando a usabilidade ao alterar o layout de "blocos" para "lista". Também auxiliou na documentação.
- **Integração com Backend**: Arthur e Matheus (Costa/Estrela): Responsáveis pela autenticação de usuário, conectando o backend (cadastros) com o frontend (tela de login).
- **Testes de Interface**: Arthur e Matheus (Costa/Estrela): Realização e otimização de testes de cadastro e verificação, totalizando mais de 130 testes para garantir a funcionalidade da integração.

### Responsáveis

- **Desenvolvedor Frontend**: Gabriel Brasil, Yuji, Matheus Costa, Matheus Estrela, Arthur, Gabriel Naka.
- **Designer UI/UX**: Gabriel Naka, Yuji

### Prazo

- **Data de conclusão**: 26-10-2025

---

## Etapa 4: Desenvolvimento Mobile

### Objetivo

Desenvolver a aplicação mobile do projeto, adaptando as funcionalidades para dispositivos móveis.

### Tarefas

- **Desenvolvimento Mobile**: Arthur,Matheus Costa, Matheus Estrela e Yuji - Desenvolveram o dashboard mobile em Streamlit e as funcionalidades de CRUD e implementação da interface mobile.
- **Integração com Backend**: Matheus Estrela - configuração da API em Python, o uso de Docker e o deploy no Azure App Services para permitir o compartilhamento do banco de dados entre a web e o mobile.
- **Testes em Dispositivos**: Gabriel Naka e Brasil foram responsáveis pela validação e testes das funcionalidades mobile.

### Responsáveis

- **Desenvolvedor Mobile**: Gabriel Brasil, Yuji, Matheus Costa, Matheus Estrela, Arthur, Gabriel Naka.
- **QA Mobile**: Gabriel Naka e Brasil

### Prazo

- **Data de conclusão**: 16-11-2025

---

## Etapa 5: Homologação e Apresentação da Solução Produzida

### Objetivo

Garantir que a solução desenvolvida esteja pronta para produção e apresentar o projeto às partes interessadas.

### Tarefas

- **Homologação**: Realizar testes finais com os stakeholders para validar a solução.
- **Correção de Bugs**: Corrigir quaisquer problemas encontrados durante a homologação.
- **Apresentação Final**: Preparar e conduzir a apresentação da solução final para os stakeholders.

### Responsáveis

- **Líder de Homologação**: Matheus Estrela
- **Gerente de Projeto**: Matheus Costa

### Prazo

- **Data de conclusão**: 07-12-2025

---

## Comunicação e Colaboração

### Ferramentas de Comunicação

- **WhatsApp**: Para comunicação diária e rápida.
- **Trello**: Para gerenciamento de tarefas e acompanhamento do progresso.
- **GitHub**: Para versionamento de código e revisão de pull requests.

### Reuniões Regulares

- **Reunião semanal**: Toda terça e quinta-feira às 08:30.
- **Reunião de revisão**: Ao final de cada etapa para revisar o progresso e ajustar o plano.

---



