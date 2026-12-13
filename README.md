<p align="center">
  <img src="docs/design-system/dover-design-system.svg" alt="Design System do Dover: cores, status de pedido, tipografia, espaçamento, raio, movimento e componentes" width="100%">
</p>

<p align="center">
  <img src="docs/design-system/dover-system-design.svg" alt="System Design do Dover: do app mobile e do navegador, passando por DNS, gateway e ingress, até a API FastAPI com GraphQL, o dashboard Streamlit e o MongoDB" width="100%">
</p>

<details>
<summary><b>🎨 Design System em texto</b>: os tokens de cor, tipografia, espaçamento, raio, movimento e breakpoints</summary>

Os valores saem de [`variables.css`](codigofonte/frontend/src/styles/base/variables.css) (web) e de [`ThemeColors.ts`](codigofonte/mobile/src/context/ThemeColors.ts) (app).

**Cores da marca**

| Token | Valor | Uso |
|---|---|---|
| Marinho | `#01122C` | fundo do ERP e início do degradê do menu |
| Azul Dover | `#004E9C` | fim do degradê do menu lateral |
| Primária | `#3498DB` | botões e links (`--primary-color`) |
| Ciano | `#45B7D1` | item ativo do menu |
| Menta | `#64FFDA` | itens ao vivo, foco e contornos |
| Laranja | `#FE9711` | destaques do dashboard (`--streamlit-orange`) |
| Azul claro | `#80DCFF` | gráficos do dashboard (`--streamlit-blue`) |

**Status de pedido** (enum `OrderStatus`): `pendente` `#F59E0B` · `em_andamento` `#3B82F6` · `enviado` `#8B5CF6` · `entregue` `#10B981` · `cancelado` `#EF4444`

**Semânticas**: sucesso `#27AE60` · aviso `#F39C12` · perigo `#E74C3C` · info `#17A2B8`

**Tipografia**: `'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`, sem fonte externa. Título de página `5.5rem` (no celular `clamp(1.8rem, 9vw, 3rem)`), título de seção `2rem`, corpo e menu `0.95rem`, rótulo de seção `0.7rem` em caixa alta.

| Espaçamento | | Raio | | Movimento | |
|---|---|---|---|---|---|
| `xs` | `0.25rem` | `sm` | `0.25rem` | rápido | `0.15s` |
| `sm` | `0.5rem` | `md` | `0.5rem` | normal | `0.3s` |
| `md` | `1rem` | `lg` | `0.75rem` | lento | `0.5s` |
| `lg` | `1.5rem` | `xl` | `1rem` | | |
| `xl` | `2rem` | `xxl` | `1.5rem` | | |
| `xxl` | `3rem` | | | | |

**Breakpoints**: `576` · `768` · `992` · `1200` px. Abaixo de `992px` o menu lateral vira gaveta (☰); no desktop ele recolhe para só os ícones.

**App mobile**: tema claro com fundo `#F8F9FA`, primária `#5A84AD` e destaque `#007BFF`; tema escuro com fundo `#0F172A`, superfície `#1E293B`, primária `#3B82F6` e destaque `#06B6D4`.

</details>

> **Cópia pública do Projeto Dover**, publicada por [Matheus Estrela](https://github.com/MatheusEstrela-dev).
> O repositório original da equipe fica na organização da PUC Minas e é privado.
> Esta cópia traz o código final (branch `dev`) **sem o histórico de commits e sem credenciais**:
> senhas, chaves de API e strings de conexão foram trocadas por marcadores, e os arquivos `.env` viraram `.env.example`.
> Projeto feito em equipe (integrantes abaixo), sob a licença Apache 2.0.

# Projeto Dover

`💻 Analise e Desenvolvimento de Sistemas`  
`📱 Api Distribuida`  
`📚 4º Semestre - PUC Minas`

---

> Inspirado na cidade portuária de Dover — um dos pontos de conexão mais estratégicos entre o Reino Unido e a Europa — este projeto adota a metáfora do porto como hub para representar a função central da plataforma: conectar pessoas e serviços de maneira ágil, segura e organizada.

Assim como o **Estreito de Dover** facilita a travessia de milhões de passageiros e mercadorias todos os anos, a solução proposta atua como um “estreito digital”, integrando clientes a prestadores de serviços qualificados. A plataforma busca reduzir a distância entre demanda e oferta, funcionando como um espaço confiável onde o fluxo de informações é gerenciado com eficiência, transparência e confiabilidade.

Ao centralizar interações, oferecer ferramentas de avaliação e promover maior visibilidade para profissionais autônomos, o Projeto Dover contribui para a formalização do mercado, incentiva a confiança nas relações de prestação de serviços e amplia as oportunidades de quem contrata e de quem oferece seu trabalho.

---

## 👥 Integrantes

-   👨‍💻 Arthur Isidorio
-   👨‍💻 Gabriel Brasil
-   👨‍💻 Gabriel Nakazato
-   👨‍💻 Matheus Costa
-   👨‍💻 Matheus Estrela
-   👨‍💻 Yuji Ohashi

## 👨‍🏫 Orientador

> Leonardo Vilela Cardoso

---

## 🚀 Instruções de Utilização

Para utilizar e visualização do nosso projeto siga as orientaçoes abaixo:

### 📦 1. Clonar e Instalar Dependências

Clone o repositório do projeto para sua máquina e acesse o diretório clonado.  
Execute o arquivo **START.BAT** ⚙️ para inicialização completa do ambiente, depois rode `npm install` ou `yarn install` para instalar as dependências.  
Se o projeto requer variáveis de ambiente, configure o arquivo **.env** conforme as instruções fornecidas.

### 📲 2. Executar o Projeto com Expo

Com as dependências instaladas, inicie o servidor do Expo com o comando `expo start`.  
Isso abrirá a interface do Expo Dev Tools, permitindo que você escolha executar o aplicativo em um emulador (Android ou iOS) ou em um dispositivo físico usando o aplicativo **Expo Go**.

📘 Para mais detalhes sobre a configuração e uso, consulte a documentação completa disponível no Notion:  
👉 [**Documentação Mobile**](https://www.notion.so/DOCUMENTACAO-MOBILE-1900f2194d9280499579c2a3c83254ba?pvs=4)

---

### 📎 Instalação Rápida (APK)

Se preferir apenas **testar o aplicativo diretamente em um dispositivo Android**, você pode baixar o APK pelo link abaixo:

🔗 [Download do APK do Projeto (80 MB)](https://drive.usercontent.google.com/download?id=1nwaDjQmAimfmBHFgmv07ci9o20eO_9V4&export=download&confirm=t)

⚠️ **Disclaimer:**

> Esta versão APK foi gerada para fins de demonstração. Certifique-se de permitir a instalação de fontes desconhecidas no seu dispositivo Android para conseguir instalá-lo corretamente.

📵 **Atenção usuários iOS:**

> Devido às **políticas de restrições de segurança da Apple**, **não conseguimos gerar uma versão de build para iOS** no momento.

---
### 📎 Links da Aplicação

🔗 [Dover Web](https://doversite.azurewebsites.net/)

🔗 [API Dover](https://apidover.azurewebsites.net/)

🔗 [Dashboard](https://dashboarddover.azurewebsites.net/)

🔑 Login de demonstração: `demo@dover.com` / `dover2026` (conta de visitante; os dados são de exemplo e voltam ao estado inicial quando a demo dorme)

⏳ A demo dorme quando ninguém usa: o primeiro acesso leva até 1 minuto.

---

# 📄 Documentação

<ol>
<li>📘 <a href="docs/01-Documentação de Contexto.md"> Documentação de Contexto</a></li>
<li>📘 <a href="docs/02-Especificação do Projeto.md"> Especificação do Projeto</a></li>
<li>📘 <a href="docs/03-Metodologia.md"> Metodologia</a></li>
<li>📘 <a href="docs/04-Projeto de Interface.md"> Projeto de Interface</a></li>
<li>📘 <a href="docs/05-Arquitetura da Solução.md"> Arquitetura da Solução</a></li>
<li>📘 <a href="docs/06-Template Padrão da Aplicação.md"> Template Padrão da Aplicação</a></li>
<li>📘 <a href="docs/07-Programação de Funcionalidades.md"> Programação de Funcionalidades</a></li>
<li>🧪 <a href="docs/08-Registro de Testes Unitários.md"> Plano de Testes de Software</a></li>
<li>🧪 <a href="docs/09-Registro de Testes de Integração.md"> Registro de Testes de Software</a></li>
<li>🧪 <a href="docs/10-Registro de Testes de Sistema.md"> Plano de Testes de Usabilidade</a></li>
<li>🧪 <a href="docs/11-Registro de Contribuição.md"> Registro de Contribuição</a></li>
<li>📊 <a href="docs/12-Apresentação do Projeto.md"> Apresentação do Projeto</a></li>
<li>🔗 <a href="docs/13-Referências.md"> Referências</a></li>
</ol>

---

# 💻 Código

-   📂 <a href="/CodigoFonte">Código Fonte</a>

# 🎤 Apresentação

-   🎬 <a href="presentation/README.md">Apresentação da solução</a>
