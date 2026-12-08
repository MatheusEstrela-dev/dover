from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from strawberry.fastapi import GraphQLRouter
from contextlib import asynccontextmanager
import os # Movido para o topo do ficheiro
from app.export.exportsheet import router as export_router
from contextlib import asynccontextmanager 
from app.database import connect_to_mongo, close_mongo_connection
from app.graphql.schema import schema
from app.auth.routes import router as auth_router
from app.auth.auth import create_admin_user, migrate_existing_users
from app.health import health_router
from app.landing import landing_router
from app.dashboard.routes import router as dashboard_router, public_router as dashboard_public_router
from app.streamlit_manager import streamlit_manager


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Gerencia o ciclo de vida da aplicação"""
    # Startup
    await connect_to_mongo()
    await migrate_existing_users()  # Migrar usuários existentes para autenticação
    await create_admin_user()  # Criar usuário admin se não existir
    
    # Iniciar Streamlit automaticamente
    if os.getenv("STREAMLIT_AUTO_START", "true").lower() == "true":
        streamlit_port = int(os.getenv("STREAMLIT_PORT", "8501"))
        streamlit_host = os.getenv("STREAMLIT_HOST", "0.0.0.0")
        
        print("🚀 Iniciando Streamlit Dashboard automaticamente...")
        
        # REMOVIDO: Bloco de instalação automática do Streamlit.
        # Esta é uma má prática. As dependências devem ser declaradas
        # no ficheiro `requirements.txt` e instaladas durante a construção
        # da imagem Docker.
        
        if streamlit_manager.start_streamlit(port=streamlit_port, host=streamlit_host):
            print(f"✅ Dashboard Streamlit disponível em: http://{streamlit_host}:{streamlit_port}")
            print(f"📊 Acesse o dashboard em: http://localhost:{streamlit_port}")
        else:
            print("❌ Falha ao iniciar Dashboard Streamlit")
            print("💡 Você pode iniciar manualmente com: streamlit run DASHBOARD/dash_projeto_dover.py")
    
    yield
    
    # Shutdown
    print("🛑 Parando serviços...")
    streamlit_manager.stop_streamlit()
    await close_mongo_connection()


app = FastAPI(
    title="Dover API",
    description="API do projeto Dover com GraphQL e MongoDB",
    version="1.0.0",
    lifespan=lifespan
)

# Configuração CORS
# Lê as origens do CORS a partir de uma variável de ambiente
origins_str = os.getenv("CORS_ORIGINS", "http://localhost:3000")
origins = [origin.strip() for origin in origins_str.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Landing page (página inicial)
app.include_router(landing_router)

# Rotas de autenticação
app.include_router(auth_router)

# Rotas de health check
app.include_router(health_router)

# Rotas do dashboard
app.include_router(dashboard_router)

# Rotas públicas do dashboard para mobile
app.include_router(dashboard_public_router)

# Rotas de exportação
app.include_router(export_router, prefix="/api/export", tags=["Exportação"])

# Rotas de controle do Streamlit (comentado - não implementado ainda)
# app.include_router(streamlit_router)

# Router GraphQL
graphql_app = GraphQLRouter(schema, graphiql=True)
app.include_router(graphql_app, prefix="/graphql")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

