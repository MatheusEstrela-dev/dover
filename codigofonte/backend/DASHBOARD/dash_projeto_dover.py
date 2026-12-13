import os

import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import streamlit as st
from pymongo import MongoClient

# --- CONFIGURAÇÃO DO MONGODB ---
# Mesmas variáveis do backend (app/database.py): DATABASE_TYPE=azure usa a conexão do Azure,
# qualquer outro valor usa o MongoDB local.
if os.getenv("DATABASE_TYPE", "local") == "azure":
    MONGO_URI = os.getenv("MONGO_URI") or os.getenv("MONGODB_AZURE_URL") or ""
    DB_NAME = os.getenv("MONGODB_AZURE_DATABASE", "Dover")
else:
    MONGO_URI = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    DB_NAME = os.getenv("MONGODB_DATABASE", "dover_dev")
COLLECTION_NAME = "products"

# --- CONFIGURAÇÃO INICIAL STREAMLIT ---
st.set_page_config(layout="wide")

# --- PALETA DE CORES ---
COR_AZUL_ESCURO = "#004082"
COR_AZUL_CLARO = "#80DCFF"
COR_LARANJA = "#FE9711"

# --- ESTILO GERAL DO STREAMLIT (CORREÇÕES DE TEMA E BARRA SUPERIOR) ---
st.markdown(
    """
    <style>
    /* 1. NOVO BACKGROUND PRINCIPAL: #01122C */
    .stApp {
        background-color: #01122C;
    }
    
    /* 2. OCULTAR BARRA DE DECORAÇÃO (Linha branca/vermelha de carregamento) */
    [data-testid="stDecoration"] {
        background-image: none;
        background-color: #01122C; /* Garante que fique escuro se aparecer */
        height: 0px; 
    }
    
    /* 3. OCULTAR O CABEÇALHO DO MENU (Onde fica o botão 'Deploy' e o menu hambúrguer) */
    header {
        visibility: hidden;
        height: 0px;
    }
    
    /* 4. REFORÇO: TÍTULOS (h1, h2, h3, h4) e TEXTOS em BRANCO para legibilidade */
    h1, h2, h3, h4, p, label, .stMarkdown, .stMetric, .css-1dp5vir { 
        color: white !important; /* Uso do !important para sobrescrever regras do Streamlit */
    }
    
    /* 5. Estilo da Barra Lateral (Mantido) */
    [data-testid="stSidebar"] {
        background-color: #0F172A;
    }
    [data-testid="stSidebar"] label {
        color: white;
    }
    
    /* 6. Cores de alguns elementos de entrada (Seletor, Input) */
    .stSelectbox [data-testid="stFakeSelectbox"], 
    .stTextInput div div input {
        color: black; 
        background-color: white;
    }
    
    /* 7. Ajuste para o texto nos widgets de métrica */
    [data-testid="stMetricValue"] {
        color: #80DCFF !important; /* Cor dos valores (e.g., 130, R$ 502.000,00) */
    }
    
    /* 8. Ajuste para o texto descritivo das métricas (Total de Produtos, etc.) */
    [data-testid="stMetricLabel"] {
        color: white !important; 
    }
    
    /* 9. Estilo do st.dataframe para melhorar contraste (Cor do texto no cabeçalho) */
    .dataframe th {
        color: white !important;
    }
    
    </style>
    """,
    unsafe_allow_html=True
)

st.title("📦 Dashboard de Análise de Produtos - Fonte: MongoDB")

# --- FUNÇÃO DE CARREGAMENTO DOS DADOS (CACHE 60s) ---
@st.cache_data(ttl=60)
def carregar_dados_dover_completo_v4():
    try:
        with MongoClient(MONGO_URI) as client:
            db = client[DB_NAME]
            collection = db[COLLECTION_NAME]

            docs = list(collection.find({}))
            if not docs:
                return None

            df = pd.DataFrame(docs)

        # Renomear colunas
        df = df.rename(columns={
            "name": "PRODUTO",
            "category": "CATEGORIA",
            "stock": "QUANTIDADE",
            "price": "VALOR ÚNICO",
            "description": "DESCRIÇÃO_PRODUTO"
        })

        # Remover colunas desnecessárias
        cols_to_drop = ["_id", "created_at", "updated_at"]
        df = df.drop(columns=[c for c in cols_to_drop if c in df.columns], errors="ignore")

        # Converter tipos
        df["QUANTIDADE"] = pd.to_numeric(df["QUANTIDADE"], errors="coerce").fillna(0).astype(int)
        df["VALOR ÚNICO"] = pd.to_numeric(df["VALOR ÚNICO"], errors="coerce").fillna(0)

        # Calcular valor total
        df["VALOR TOTAL"] = df["VALOR ÚNICO"] * df["QUANTIDADE"]

        return df

    except Exception as e:
        st.error(f"Erro ao carregar os dados do MongoDB: {e}")
        st.warning("Verifique a URI, as credenciais e o status da instância no Azure Cosmos DB.")
        return None


# --- CARREGAR OS DADOS ---
df = carregar_dados_dover_completo_v4()

# --- SE DADOS EXISTIREM ---
if df is not None and not df.empty:

    colunas_essenciais = ["CATEGORIA", "QUANTIDADE", "VALOR ÚNICO", "PRODUTO"]
    if not all(col in df.columns for col in colunas_essenciais):
        st.error("Erro no mapeamento: O DataFrame final não tem as colunas essenciais.")
        st.write("Colunas esperadas:", colunas_essenciais)
        st.write("Colunas encontradas:", list(df.columns))
        st.stop()

    # --- FILTROS NO TOPO ---
    st.markdown("### 🔍 Filtros de Pesquisa")

    col_filtro1, col_filtro2 = st.columns(2)

    with col_filtro1:
        categorias = sorted(df["CATEGORIA"].dropna().unique())
        categoria_selecionada = st.selectbox("Categoria", ["Todas"] + list(categorias))

    with col_filtro2:
        produtos = sorted(df["PRODUTO"].dropna().unique())
        produto_selecionado = st.selectbox("Produto", ["Todos"] + list(produtos))

    # --- FILTRAGEM DO DATAFRAME ---
    df_filtrado = df.copy()
    if categoria_selecionada != "Todas":
        df_filtrado = df_filtrado[df_filtrado["CATEGORIA"] == categoria_selecionada]
    if produto_selecionado != "Todos":
        df_filtrado = df_filtrado[df_filtrado["PRODUTO"] == produto_selecionado]

    if df_filtrado.empty:
        st.warning("Nenhum dado encontrado para os filtros selecionados.")
        st.stop()

    # --- MÉTRICAS ---
    st.header("📊 Principais Métricas")

    total_produtos = df_filtrado["QUANTIDADE"].sum()
    valor_total = df_filtrado["VALOR TOTAL"].sum()

    col1, col2 = st.columns(2)
    with col1:
        st.metric("Total de Produtos", int(total_produtos))
    with col2:
        # Formatação de Moeda
        valor_formatado = f"R$ {valor_total:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
        st.metric("Valor Total do Estoque", valor_formatado)

    # --- TABELA DE DADOS DETALHADOS ---
    st.subheader("📋 Tabela de Dados Detalhados")

    df_para_exibir = df_filtrado.copy()
    df_para_exibir["Valor Unitário"] = df_para_exibir["VALOR ÚNICO"].apply(lambda x: f"R$ {x:,.2f}".replace(",", "X").replace(".", ",").replace("X", "."))
    df_para_exibir["Valor Total"] = df_para_exibir["VALOR TOTAL"].apply(lambda x: f"R$ {x:,.2f}".replace(",", "X").replace(".", ",").replace("X", "."))
    df_para_exibir = df_para_exibir.rename(columns={"DESCRIÇÃO_PRODUTO": "Descrição"})

    cols_display = ["PRODUTO", "Descrição", "Valor Unitário", "CATEGORIA", "QUANTIDADE", "Valor Total"]
    df_para_exibir = df_para_exibir[[col for col in cols_display if col in df_para_exibir.columns]]

    st.dataframe(df_para_exibir)

    # --- GRÁFICO 1: DISTRIBUIÇÃO ---
    st.header("📦 Distribuição da Quantidade de Produtos")

    # Configurando o estilo para gráficos (Fundo escuro e texto branco)
    plt.style.use('dark_background')
    
    fig1, ax1 = plt.subplots(figsize=(20, 4))
    fig1.patch.set_facecolor('#0A1B36') # Cor de fundo do gráfico
    ax1.set_facecolor('#0A1B36')        # Cor de fundo do eixo
    
    if df_filtrado["QUANTIDADE"].sum() > 0:
        sns.histplot(df_filtrado["QUANTIDADE"], kde=True, bins=20, ax=ax1, color=COR_AZUL_ESCURO)
        
        # --- NOVO: GRADE BRANCA ---
        ax1.grid(color='white', linestyle='--', linewidth=0.5, alpha=0.5)
        
        ax1.set_xlabel("Quantidade", color='white')
        ax1.set_ylabel("Frequência", color='white')
        ax1.tick_params(axis='x', colors='white')
        ax1.tick_params(axis='y', colors='white')
        st.pyplot(fig1)
    else:
        st.warning("Não há dados de 'Quantidade' positivos para exibir no histograma.")

    # --- GRÁFICO 2: ANÁLISE POR CATEGORIA ---
    st.header("📈 Análise por Categoria de Produto")

    col3, col4 = st.columns(2)
    with col3:
        st.subheader("Quantidade por Categoria")
        quantidade_por_categoria = df_filtrado.groupby("CATEGORIA")["QUANTIDADE"].sum().sort_values(ascending=False)
        if not quantidade_por_categoria.empty:
            fig2, ax2 = plt.subplots(figsize=(12, 7))
            fig2.patch.set_facecolor('#0A1B36') # Cor de fundo do gráfico
            ax2.set_facecolor('#0A1B36')        # Cor de fundo do eixo
            
            sns.barplot(x=quantidade_por_categoria.index, y=quantidade_por_categoria.values, color=COR_AZUL_ESCURO, ax=ax2)
            
            # --- NOVO: GRADE BRANCA (Eixo Y) ---
            ax2.grid(axis='y', color='white', linestyle='--', linewidth=0.5, alpha=0.5)
            
            ax2.set_xlabel("Categoria", color='white')
            ax2.set_ylabel("Quantidade Total", color='white')
            ax2.tick_params(axis='x', colors='white')
            ax2.tick_params(axis='y', colors='white')
            plt.xticks(rotation=45, ha="right")
            st.pyplot(fig2)
        else:
            st.warning("Não há dados de quantidade por categoria para exibir.")

    with col4:
        st.subheader("Valor por Categoria")
        valor_total_por_categoria = df_filtrado.groupby("CATEGORIA")["VALOR TOTAL"].sum().sort_values(ascending=False)
        if not valor_total_por_categoria.empty:
            fig3, ax3 = plt.subplots(figsize=(12, 7))
            fig3.patch.set_facecolor('#0A1B36') # Cor de fundo do gráfico
            ax3.set_facecolor('#0A1B36')        # Cor de fundo do eixo
            
            sns.barplot(x=valor_total_por_categoria.index, y=valor_total_por_categoria.values, color=COR_AZUL_CLARO, ax=ax3)
            
            # --- NOVO: GRADE BRANCA (Eixo Y) ---
            ax3.grid(axis='y', color='white', linestyle='--', linewidth=0.5, alpha=0.5)
            
            ax3.set_xlabel("Categoria", color='white')
            ax3.set_ylabel("Valor Total (R$)", color='white')
            ax3.tick_params(axis='x', colors='white')
            ax3.tick_params(axis='y', colors='white')
            plt.xticks(rotation=45, ha="right")
            st.pyplot(fig3)
        else:
            st.warning("Não há dados de valor por categoria para exibir.")

    # --- GRÁFICOS DE PIZZA ---
    st.header("Análise de Quantidade e Valor de Produtos")

    col1_pie, col2_pie = st.columns(2)
    with col1_pie:
        st.subheader("Valor por Categoria")
        valor_por_categoria_pie = df_filtrado.groupby("CATEGORIA")["VALOR TOTAL"].sum()
        if not valor_por_categoria_pie.empty:
            fig_pizza_valor, ax_pizza_valor = plt.subplots(figsize=(8, 8))
            fig_pizza_valor.patch.set_facecolor('#0A1B36') # Cor de fundo do gráfico
            
            ax_pizza_valor.pie(
                valor_por_categoria_pie,
                labels=valor_por_categoria_pie.index,
                autopct="%1.1f%%",
                startangle=90,
                colors=[COR_AZUL_ESCURO, COR_AZUL_CLARO, COR_LARANJA],
                textprops={'color': "white"} 
            )
            ax_pizza_valor.axis("equal")
            st.pyplot(fig_pizza_valor)

    with col2_pie:
        st.subheader("Quantidade por Categoria")
        quantidade_por_categoria_pie = df_filtrado.groupby("CATEGORIA")["QUANTIDADE"].sum()
        if not quantidade_por_categoria_pie.empty:
            fig_pizza_quant, ax_pizza_quant = plt.subplots(figsize=(8, 8))
            fig_pizza_quant.patch.set_facecolor('#0A1B36') # Cor de fundo do gráfico
            
            ax_pizza_quant.pie(
                quantidade_por_categoria_pie,
                labels=quantidade_por_categoria_pie.index,
                autopct="%1.1f%%",
                startangle=90,
                colors=[COR_AZUL_ESCURO, COR_AZUL_CLARO, COR_LARANJA],
                textprops={'color': "white"} 
            )
            ax_pizza_quant.axis("equal")
            st.pyplot(fig_pizza_quant)
        else:
            st.warning("Nenhum dado de quantidade por categoria para exibir.")
            
    # Remove o estilo 'dark_background' após o uso dos gráficos
    plt.style.use('default') 

# --- SE A COLEÇÃO ESTIVER VAZIA ---
elif df is not None and df.empty:
    st.warning("O carregamento do MongoDB foi bem-sucedido, mas a coleção está vazia. Verifique o nome da coleção: 'products'.")

# --- SE DER ERRO ---
else:
    st.error("Erro ao carregar os dados do MongoDB. Verifique a conexão.")