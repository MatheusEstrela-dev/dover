# Especificações do Projeto

Nesta seção, serão detalhados os elementos essenciais para a definição e desenvolvimento do sistema ERP Dover. Começaremos pela identificação das personas, seguindo para a redação das histórias de usuário, e, em seguida, exploraremos os requisitos funcionais e não funcionais, além das restrições do projeto. O objetivo é fornecer uma visão estruturada e concreta, que alinhe as necessidades dos usuários às expectativas do negócio e às possibilidades técnicas, servindo como base para o planejamento e implantação da solução.

## Personas

| ![perfil 1](../docs/img/perfil1.jpg)                                                    |
| --------------------------------------------------------------------------------------- |
| `Nome da empresa`: NovaVida Alimentos Ltda                                              |
| `Setor / segmento:` Distribuição de produtos alimentícios (perecíveis e não perecíveis) |
| `Localização:` Contagem – Região Metropolitana de Belo Horizonte/MG                     |
| `Representante:` Cláudia Gomes – Gerente de Operações                                   |

|`Cenário atual / necessidade:`
A NovaVida trabalha com distribuição de alimentos para supermercados e restaurantes da região metropolitana. Atualmente utiliza planilhas para controlar a entrada e saída de produtos do estoque. Isso tem gerado inconsistências na reposição de itens com validade curta, aumento da perda de mercadorias e atrasos no processo logístico por falta de integração com o setor de entregas.|
|`Expectativas com o sistema:`
Implementar um sistema capaz de integrar o estoque com o planejamento logístico, fornecendo alertas de vencimento, controle automático de reposição e visibilidade em tempo real das entradas e saídas, reduzindo desperdícios e melhorando a eficiência das entregas.|

| ![perfil 2](../docs/img/perfil2.jpg)                                 |
| -------------------------------------------------------------------- |
| ` Nome da empresa:` MedPrime Distribuidora                           |
| `Setor / segmento:` Distribuição de materiais médicos e hospitalares |
| `Localização:` Belo Horizonte/MG                                     |
| `Representante: ` Ricardo Mendonça – Diretor Comercial               |

|`Cenário atual / necessidade: `
A MedPrime atende clínicas e laboratórios da região de BH com entrega diária de produtos|
altamente controlados (luvas, instrumentos descartáveis, medicamentos, reagentes). A empresa utiliza um sistema básico para pedidos, mas o módulo de estoque não é integrado com o processo logístico, o que provoca atrasos nas reposições e falhas no histórico de rastreabilidade de lotes.|
|`Expectativas com o sistema: `
Adotar uma solução integrada que conecte os registros de estoque às rotas de entrega, com capacidade de rastrear lotes e datas de validade, gerar relatórios automáticos para auditorias e reduzir o tempo entre registro de pedido e expedição.|

![perfil 3](../docs/img/perfil3.jpg)
|---------|
|`Nome da empresa: AutoMec Peças Brasil`|
|`Setor / segmento: ` Comércio e distribuição de autopeças|
|`Localização: ` Betim – Região Metropolitana de Belo Horizonte/MG|
|`Representante: ` Felipe Duarte – Coordenador de Logística|
|`Cenário atual / necessidade: `
A AutoMec fornece peças automotivas para oficinas e concessionárias regionais. Apesar de possuir um sistema de vendas, o controle de estoque ainda é realizado manualmente e não possui integração com os pedidos recebidos, o que provoca atrasos no atendimento e frequentes erros de disponibilização de produtos (venda de itens já esgotados ou com baixa rotatividade).|
|`Expectativas com o sistema: `
Implantar um sistema que centralize as informações de estoque e pedidos, com atualização automática da disponibilidade de peças, controle de giro e geração de relatórios para auxiliar o planejamento de compras e otimização do espaço físico no estoque.|

![perfil 4](../docs/img/perfil4.jpg)
|---------|
|`Nome da empresa: BioEssence Cosméticos`|
|`Setor / segmento: ` Produção e distribuição de cosméticos naturais|
|`Localização: ` Nova Lima – Região Metropolitana de Belo Horizonte/MG|
|`Representante: ` Mariana Rezende – Gestora de Supply Chain|
|`Cenário atual / necessidade: `
A BioEssence possui um pequeno centro de produção e realiza entregas para farmácias e lojas de cosméticos. Utiliza sistemas independentes para produção e expedição, o que gera divergências entre o que está disponível em estoque e o que pode ser produzido com a matéria-prima existente. Isso impacta prazos de entrega e compromete a previsibilidade da produção.|
|`Expectativas com o sistema: `
Adotar uma solução integrada que permita acompanhar, em tempo real, o nível de matérias-primas e produtos acabados, sincronizando estoque e logística. Espera também obter dashboards com indicadores de produção e alertas de reposição automática para evitar rupturas.|

| ![perfil 5](../docs/img/perfil5.jpg)                                           |
| ------------------------------------------------------------------------------ |
| `Nome da empresa: FrigoSul Carnes e Frios`                                     |
| `Setor / segmento: ` Distribuição de carnes resfriadas e congeladas            |
| `Localização: ` Ribeirão das Neves – Região Metropolitana de Belo Horizonte/MG |
| `Representante: ` Anderson Paiva – Supervisor de Operações                     |

|`Cenário atual / necessidade: `
A FrigoSul distribui carnes para supermercados e restaurantes. Como trabalha com produtos de alta perecibilidade e diferentes temperaturas de armazenamento, possui dificuldade para controlar os prazos de validade e a disponibilidade em tempo real. Usa controles paralelos (sistema + planilhas), o que gera retrabalho e risco de expedição de produtos fora do prazo.|
|`Expectativas com o sistema: `
Obter um controle integrado que sinalize os produtos próximos ao vencimento, automatize o giro por lote e conecte as informações de estoque diretamente com o cronograma de entregas, garantindo rastreabilidade e redução de perdas.|

## Histórias de Usuários

Com base na análise das personas foram identificadas as seguintes histórias de usuários:

| EU COMO... `PERSONA`                                                        | QUERO/PRECISO ... `FUNCIONALIDADE`                                  | PARA ... `MOTIVO/VALOR`                                                   |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Eu como Cláudia Gomes – Gerente de Operações da NovaVida Alimentos Ltda     | Preciso centralizar o controle das entradas e saídas de produtos    | Para reduzir desperdícios e melhorar a eficiência nas entregas            |
| Eu como Ricardo Mendonça – Diretor Comercial da MedPrime Distribuidora      | Quero integrar o estoque aos processos de entrega                   | Para garantir rastreabilidade e agilizar o atendimento às clínicas        |
| Eu como Felipe Duarte – Coordenador de Logística da AutoMec Peças Brasil    | Preciso automatizar o controle de disponibilidade de peças          | Para evitar erros de venda e otimizar o planejamento de compras           |
| Eu como Mariana Rezende – Gestora de Supply Chain da BioEssence Cosméticos  | Quero monitorar os níveis de matéria-prima e produtos em tempo real | Para sincronizar produção e logística e evitar atrasos nas entregas       |
| Eu como Anderson Paiva – Supervisor de Operações da FrigoSul Carnes e Frios | Preciso rastrear os lotes e datas de validade dos produtos          | Para garantir a segurança alimentar e evitar o envio de produtos vencidos |

# Matriz de Rastreabilidade - Requisitos Funcionais & Não Funcionais

Mapeamento relacional da cadeia de Funcionalidades da Dover Ltda. como projeto de semestre eixo 4. Segue descrição e interpretacao:

**Requisitos Funcionais (RFs):**

- **RF-001:** Módulo de Cadastro e Gestão de Produtos (incluir, editar, excluir)
- **RF-002:** Registro de informações do produto (código, descrição, categoria, quantidade, localização)
- **RF-003:** Filtros de pesquisa de produtos (categoria, região, fornecedor)
- **RF-004:** Paginação de registros em módulos
- **RF-005:** Exportação de relatórios de produtos em Excel
- **RF-006:** Sistema Login / Logout JWT
- **RF-007:** Middleware de usuário (carregar módulo/permissões)
- **RF-008:** Visualização de Dashboard com dados (BI)
- **RF-009:** Histórico de Pedidos (registro transações)
- **RF-010:** Consulta detalhada do Histórico de Pedidos
- **RF-011:** Integração com API de CEP
- **RF-012:** Backup e Rollback de Dados

**Requisitos Não Funcionais (RnFs):**

- **RnF-01:** Interface intuitiva, responsiva e adaptável
- **RnF-02:** Navegação com paginação, filtros e busca rápida
- **RnF-03:** Criptografia de senha (Hash)
- **RnF-04:** Cache de usuário REDIS
- **RnF-05:** Desempenho (carregar páginas/listas em até 3 segundos)
- **RnF-06:** Compatibilidade com navegadores modernos
- **RnF-07:** Código modular e documentado
- **RnF-08:** Docker + Terminal (ambiente de desenvolvimento/implantação)
- **RnF-09:** Aba Serviços Contratados (mencionado, mas sem detalhe de função)
- **RnF-10:** Modo Noturno
- **RnF-11:** Mensagens de erro claras para usuários

---

**Legenda:**

- 🟢 **Alta Correlação:** Relação crítica ou dependência forte.
- 🟠 **Correlação Média:** Impacto moderado no funcionamento.
- 🔴 **Baixa Dependência:** Relação fraca ou impacto eventual.
- 🟣 **Sem Impacto:** Nenhuma relação relevante.

| Requisito                                 | RnF-01 | RnF-02 | RnF-03 | RnF-04 | RnF-05 | RnF-06 | RnF-07 | RnF-08 | RnF-09 | RnF-10 | RnF-11 |
| :---------------------------------------- | :----: | :----: | :----: | :----: | :----: | :----: | :----: | :----: | :----: | :----: | :----: |
| **RF-001** (Cadastro/Gestão Produtos)     |   🟢   |   🟠   |   🟣   |   🟣   |   🟢   |   🟢   |   🟢   |   🟠   |   🟣   |   🟠   |   🟢   |
| **RF-002** (Info Produto)                 |   🟢   |   🟣   |   🟣   |   🟣   |   🟠   |   🟢   |   🟢   |   🟣   |   🟣   |   🟣   |   🟢   |
| **RF-003** (Filtros Pesquisa)             |   🟢   |   🟢   |   🟣   |   🟣   |   🟢   |   🟢   |   🟠   |   🟣   |   🟣   |   🟠   |   🟢   |
| **RF-004** (Paginação)                    |   🟢   |   🟢   |   🟣   |   🟣   |   🟢   |   🟢   |   🟠   |   🟣   |   🟣   |   🟣   |   🟢   |
| **RF-005** (Exportar Excel)               |   🟠   |   🟣   |   🟣   |   🟣   |   🟠   |   🟢   |   🟢   |   🟠   |   🟣   |   🟣   |   🟢   |
| **RF-006** (Login/Logout JWT)             |   🟢   |   🟣   |   🟢   |   🟢   |   🟢   |   🟢   |   🟢   |   🟠   |   🟣   |   🟠   |   🟢   |
| **RF-007** (Middleware Usuário)           |   🟣   |   🟣   |   🟢   |   🟢   |   🟠   |   🟣   |   🟢   |   🟠   |   🟣   |   🟣   |   🟢   |
| **RF-008** (Dashboard BI)                 |   🟢   |   🟠   |   🟣   |   🟣   |   🟢   |   🟢   |   🟢   |   🟠   |   🟣   |   🟢   |   🟢   |
| **RF-009** (Histórico Pedidos - Registro) |   🟣   |   🟣   |   🟣   |   🟣   |   🟠   |   🟣   |   🟢   |   🟠   |   🟣   |   🟣   |   🟢   |
| **RF-010** (Consulta Histórico Pedidos)   |   🟢   |   🟢   |   🟣   |   🟣   |   🟢   |   🟢   |   🟠   |   🟣   |   🟣   |   🟠   |   🟢   |
| **RF-011** (API de CEP)                   |   🟠   |   🟣   |   🟣   |   🟣   |   🟠   |   🟢   |   🟢   |   🟠   |   🟣   |   🟣   |   🟢   |
| **RF-012** (Backup/Rollback)              |   🔴   |   🔴   |   🔴   |   🔴   |   🔴   |   🔴   |   🟢   |   🟢   |   🔴   |   🔴   |   🟢   |

---

**Como interpretar e usar esta tabela:**

- **Linhas:** Representam os Requisitos Funcionais (o que o sistema deve fazer).
- **Colunas:** Representam os Requisitos Não Funcionais (como o sistema deve se comportar ou suas qualidades).
- **Interseções (Células):** Indicam a correlação entre um RF e um RnF, usando a legenda de cores/emojis.
  - Por exemplo: `RF-001` (Cadastro/Gestão Produtos) tem **Alta Correlação** (🟢) com `RnF-01` (Interface intuitiva, responsiva), porque uma interface bem projetada é crucial para a usabilidade de um módulo de cadastro. Também tem **Correlação Média** (🟠) com `RnF-05` (Desempenho), pois um cadastro lento seria um problema.
  - `RF-006` (Login/Logout JWT) tem **Alta Correlação** (🟢) com `RnF-03` (Criptografia de Senha) e `RnF-04` (Cache de Usuário REDIS), pois são tecnologias diretamente ligadas à sua implementação segura e performática.
  - `RF-012` (Backup/Rollback) tem **Alta Correlação** (🟢) com `RnF-07` (Código modular e documentado) e `RnF-08` (Docker), pois a facilidade de backup/restauração e a consistência do ambiente (Docker) dependem de uma boa estrutura de código e empacotamento.

## Restrições

O projeto está restrito pelos itens apresentados na tabela a seguir.

| ID  | Restrição                                                    |
| --- | ------------------------------------------------------------ |
| 01  | O projeto deverá ser entregue até o final do semestre        |
| 02  | Não pode ser desenvolvido um módulo de backend               |
| 03  | A equipe não poderá terceirizar o desenvolvimento do projeto |
| 04  | O projeto deverá ser testado em todas as etapas              |

## Diagrama de Casos de Uso

O diagrama de casos de uso é o próximo passo após a elicitação de requisitos, que utiliza um modelo gráfico e uma tabela com as descrições sucintas dos casos de uso e dos atores. Ele contempla a fronteira do sistema e o detalhamento dos requisitos funcionais com a indicação dos atores, casos de uso e seus relacionamentos.

![Diagrama casos de uso](img/Diagramacasosuso.jpeg)

# Gerenciamento de Projeto

De acordo com o PMBoK v6 as dez áreas que constituem os pilares para gerenciar projetos, e que caracterizam a multidisciplinaridade envolvida, são: Integração, Escopo, Cronograma (Tempo), Custos, Qualidade, Recursos, Comunicações, Riscos, Aquisições, Partes Interessadas. Para desenvolver projetos um profissional deve se preocupar em gerenciar todas essas dez áreas. Elas se complementam e se relacionam, de tal forma que não se deve apenas examinar uma área de forma estanque. É preciso considerar, por exemplo, que as áreas de Escopo, Cronograma e Custos estão muito relacionadas. Assim, se eu amplio o escopo de um projeto eu posso afetar seu cronograma e seus custos.

## Gerenciamento de Tempo

Com diagramas bem organizados que permitem gerenciar o tempo nos projetos, o gerente de projetos agenda e coordena tarefas dentro de um projeto para estimar o tempo necessário de conclusão.

![Gerenciamento de tempo](img/tempo.jpg)

O gráfico de Gantt ou diagrama de Gantt também é uma ferramenta visual utilizada para controlar e gerenciar o cronograma de atividades de um projeto. Com ele, é possível listar tudo que precisa ser feito para colocar o projeto em prática, dividir em atividades e estimar o tempo necessário para executá-las.

![Gráfico de Gantt](img/gantt.png)

## Gerenciamento de Equipe

Uma gestão eficiente de tarefas é essencial para impulsionar a produtividade do projeto. Para isso, é fundamental coordenar tanto as atividades quanto as equipes envolvidas, garantindo um gerenciamento claro e eficaz. Isso inclui a definição de responsabilidades, o acompanhamento do progresso e a adoção de ferramentas que facilitem a comunicação e a colaboração entre os membros da equipe. Dessa forma, é possível otimizar recursos, minimizar erros e garantir o cumprimento dos prazos estabelecidos. Tendo em vista isso fizemos a quadro kanban designando cada atividade para cada membro do time.

![trello](img/trello.png)
