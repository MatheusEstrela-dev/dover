"""
Mutations de Lojas - Sistema Dover ERP (Corrigido)
"""

import strawberry
from typing import Optional
from datetime import datetime
from bson import ObjectId
from app.models import Store
from ..types.outputs import StoreType
from ..types.inputs import StoreInputType

@strawberry.type
class StoreMutations:
    """Mutations relacionadas a lojas"""
    
    @strawberry.field
    async def create_store(self, input: StoreInputType) -> StoreType:
        """Cria uma nova loja"""
        
        # CORREÇÃO: Mapear manualmente os campos do 'input' (StoreInputType)
        # para o modelo 'Store' (Beanie Document).
        store_data = {
            "name": input.name,
            "cep": input.cep,
            "rua": input.rua,
            "numero": input.numero,
            "cidade": input.cidade,
            "estado": input.estado
        }
        
        # 'numero' é opcional, então o removemos se não for fornecido
        if input.numero is None:
            del store_data["numero"]
            
        store = Store(**store_data)
        await store.save()
        return StoreType.from_model(store)
    
    @strawberry.field
    async def update_store(self, id: str, input: StoreInputType) -> Optional[StoreType]:
        """Atualiza uma loja existente"""
        store = await Store.get(ObjectId(id))
        if not store:
            return None
        
        # CORREÇÃO: Mapear manualmente os campos.
        # Não usar to_pydantic() ou model_dump().
        
        store.name = input.name
        store.cep = input.cep
        store.rua = input.rua
        store.cidade = input.cidade
        store.estado = input.estado
        
        # Tratar o campo opcional 'numero'
        # Se 'numero' for enviado (mesmo que string vazia), ele atualiza.
        if input.numero is not None:
            store.numero = input.numero
        # Se você quiser que 'None' apague o campo, descomente abaixo
        # else:
        #    store.numero = None

        store.updated_at = datetime.now()
        await store.save()
        return StoreType.from_model(store)
    
    @strawberry.field
    async def delete_store(self, id: str) -> bool:
        """Remove uma loja"""
        store = await Store.get(ObjectId(id))
        if store:
            await store.delete()
            return True
        return False
