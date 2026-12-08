"""
Configurações centralizadas do Dover
"""
import os

# Configurações do MongoDB Azure
MONGODB_CONFIG = {
    "DATABASE_TYPE": "azure",
    "MONGO_URI": "mongodb+srv://<usuario>:<senha>@<seu-cluster>/",
    "MONGODB_AZURE_DATABASE": "Dover"
}

# Configurações do Streamlit
STREAMLIT_CONFIG = {
    "STREAMLIT_AUTO_START": "true",
    "STREAMLIT_PORT": "8501",
    "STREAMLIT_HOST": "0.0.0.0"
}

# Configurações do FastAPI
FASTAPI_CONFIG = {
    "FASTAPI_HOST": "0.0.0.0",
    "FASTAPI_PORT": "8000"
}

def configure_environment():
    """Configura todas as variáveis de ambiente necessárias"""
    # Aplicar configurações do MongoDB
    for key, value in MONGODB_CONFIG.items():
        os.environ[key] = value
    
    # Aplicar configurações do Streamlit
    for key, value in STREAMLIT_CONFIG.items():
        os.environ[key] = value
    
    # Aplicar configurações do FastAPI
    for key, value in FASTAPI_CONFIG.items():
        os.environ[key] = value
    
    print("Variaveis de ambiente configuradas:")
    print(f"  Streamlit: http://localhost:{STREAMLIT_CONFIG['STREAMLIT_PORT']}")
    print(f"  FastAPI: http://localhost:{FASTAPI_CONFIG['FASTAPI_PORT']}")
    print(f"  MongoDB: Azure Cosmos DB")

if __name__ == "__main__":
    configure_environment()
