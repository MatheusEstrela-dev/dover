from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.models import User, Product, Order, Store # <--- ADICIONADO Store AQUI
import os
from urllib.parse import quote_plus


class Database:
    client: AsyncIOMotorClient = None
    database = None


db = Database()


async def connect_to_mongo():
    """Conecta ao MongoDB usando variáveis de ambiente"""
    try:
        # Verificar tipo de database configurado
        database_type = os.getenv("DATABASE_TYPE", "local")
        
        if database_type == "azure":
            # Usar MongoDB Azure
            connection_string = os.getenv("MONGO_URI") or os.getenv("MONGODB_AZURE_URL")
            database_name = os.getenv("MONGODB_AZURE_DATABASE", "Dover")
            
            if not connection_string:
                raise ValueError("MONGO_URI ou MONGODB_AZURE_URL não configurado para Azure")
            
            print("🌍 Conectando ao MongoDB Azure Cosmos DB...")
            
        else:
            # Usar MongoDB local
            mongodb_url = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
            database_name = os.getenv("MONGODB_DATABASE", "dover_dev")
            connection_string = mongodb_url
            
            print("🏠 Conectando ao MongoDB local...")
        
        # Criar cliente MongoDB
        db.client = AsyncIOMotorClient(connection_string)
        
        # Selecionar database
        db.database = db.client[database_name]
        
        # Testar conexão
        await db.client.admin.command('ping')
        
        # Inicializar Beanie com os modelos
        await init_beanie(
            database=db.database,
            document_models=[
                User, 
                Product, 
                Order, 
                Store  
            ]
        )
        
        print(f"✅ Conectado ao MongoDB ({database_type}) - Database: {database_name}")
        
    except Exception as e:
        print(f"❌ Erro ao conectar ao MongoDB: {e}")
        print(f"🔍 Tipo de database: {os.getenv('DATABASE_TYPE', 'local')}")
        print(f"🔍 Connection string configurada: {'Sim' if os.getenv('MONGO_URI') or os.getenv('MONGODB_AZURE_URL') else 'Não'}")
        raise


async def close_mongo_connection():
    """Fecha a conexão com o MongoDB"""
    if db.client:
        db.client.close()
        print("🔌 Conexão com MongoDB fechada")


async def get_database():
    """Retorna a instância do database"""
    return db.database