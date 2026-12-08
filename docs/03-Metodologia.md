# Metodologia

A metodologia adotada pela equipe do ERP Dover foi estruturada com base em metodologias ágeis amplamente utilizadas no mercado, garantindo organização, colaboração contínua e entregas incrementais. O desenvolvimento é orientado por práticas do Scrum, que define papéis, eventos e artefatos para promover ciclos curtos de entrega e alinhamento frequente com os objetivos do projeto.

Além do Scrum, serão incorporados elementos do Kanban, utilizados para visualização do fluxo de trabalho e acompanhamento do progresso das tarefas no GitHub Projects, permitindo maior transparência e gestão visual do andamento das sprints. Em momentos específicos, também são aplicadas práticas do Extreme Programming (XP), como integração contínua e code review, visando aumentar a qualidade técnica do software.

## Ferramentas do Projeto Dover

| Camada                   | Tecnologia / Ferramenta  | Propósito                                                 | Justificativa da Escolha                                                     |
| ------------------------ | ------------------------ | --------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **Backend (API)**        | FastAPI + GraphQL        | Exposição de serviços e integração entre módulos do ERP   | Framework moderno, rápido, com tipagem forte e suporte a GraphQL             |
| **Banco de Dados**       | Cosmos DB                | Armazenamento NoSQL distribuído e escalável               | Flexível para dados de estoque e integração nativa com nuvem                 |
| **Frontend Web**         | Next.js (React) + Apollo | Interface web responsiva integrada ao backend GraphQL     | React consolidado, Next.js otimiza SSR/SSG e Apollo facilita queries GraphQL |
| **Aplicação Mobile**     | React Native + Expo      | Aplicativo móvel multiplataforma integrado ao backend     | Entrega rápida em Android/iOS, integração simples com APIs                   |
| **Containerização**      | Docker + Docker Hub      | Empacotamento e distribuição de serviços em contêineres   | Portabilidade e padronização de ambiente                                     |
| **Hospedagem Backend**   | jwnkina ci / cd          | Deploy contínuo do backend com autoscaling                | Fácil integração CI/CD e baixo custo para MVP                                |
| **Hospedagem Frontend**  | Azure                    | Deploy contínuo do frontend Next.js                       | Especializada em React/Next.js, integração simples com GitHub                |
| **Controle de Versão**   | Git + GitHub             | Versionamento de código, issues e branches                | Ferramenta padrão do mercado, integração com CI/CD                           |
| **Gerenciamento Ágil**   | GitHub Projects (Kanban) | Organização de backlog, sprints e tarefas                 | Integrado ao repositório, facilita rastreamento de issues                    |
| **Documentação**         | Notion                   | Centralização de documentação e atas do projeto           | Interface intuitiva, colaborativa e acessível                                |
| **Design de Interfaces** | Figma                    | Criação de protótipos, telas e wireframes                 | Colaboração em tempo real, usado amplamente por designers                    |
| **Comunicação**          | Slack / Discord          | Comunicação e reuniões rápidas da equipe                  | Suporte a integração com GitHub e Notion                                     |
| **Editor de Código**     | VS Code                  | Desenvolvimento de backend, frontend e scripts auxiliares | Popular, extensível e com integração nativa ao Git/GitHub                    |

## Controle de Versão

A ferramenta de controle de versão adotada no projeto foi o
[Git](https://git-scm.com/), sendo que o [Github](https://github.com)
foi utilizado para hospedagem do repositório.

O projeto segue a seguinte convenção para o nome de branches:

- `main`: versão estável já testada do software

- `dev`: versão de desenvolvimento do software

Quanto à gerência de issues, o projeto adota a seguinte convenção para
etiquetas:

- `documentation`: melhorias ou acréscimos à documentação
- `bug`: uma funcionalidade encontra-se com problemas
- `enhancement`: uma funcionalidade precisa ser melhorada
- `feature`: uma nova funcionalidade precisa ser introduzida

Discuta como a configuração do projeto foi feita na ferramenta de versionamento escolhida. Exponha como a gerência de tags, merges, commits e branchs é realizada. Discuta como a gerência de issues foi realizada.

## Gerenciamento de Projeto

### Divisão de Papéis

A organização da equipe adota o framework Scrum, distribuindo as responsabilidades da seguinte forma:

Scrum Master: Matheus Estrela

Product Owner: Matheus Vinicio

Equipe de Desenvolvimento: Arhur Isidorio, Gabriel Brasil, Gabriel Nakazato, Matheus Vinicio, Matheus Estrela, Yuji Ohashi.

Equipe de Design: Gabriel Nakazato, Yuji Ohashi

### Processo

A equipe adota o Scrum como metodologia ágil principal, estruturando o desenvolvimento do ERP Dover em sprints semanais. Cada sprint contempla planejamento, execução, revisão e retrospectiva, permitindo entregas incrementais e frequente validação com os objetivos do projeto.

O acompanhamento das atividades é realizado por meio do GitHub Projects, utilizando quadros no estilo Kanban para organizar backlog, tarefas em andamento e itens concluídos. As issues no GitHub representam histórias de usuário, melhorias e correções, sendo priorizadas pelo Product Owner e detalhadas com critérios de aceite.









