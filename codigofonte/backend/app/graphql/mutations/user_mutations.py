"""
Mutations de Usuários - Sistema Dover ERP
"""

import strawberry
from typing import Optional
from datetime import datetime
from bson import ObjectId
from app.models import User
from ..types.outputs import UserType
from ..types.inputs import UserInputType
import logging # Para logs

log = logging.getLogger(__name__)

@strawberry.type
class UserMutations:
    """Mutations relacionadas a usuários"""
    
    @strawberry.field
    async def create_user(self, input: UserInputType) -> UserType:
        """Cria um novo usuário"""
        log.info(f"Tentando criar usuário com email: {input.email}")
        
        # Verificar se email já existe (case-insensitive)
        existing_user = await User.find_one({"email": {"$regex": f"^{input.email}$", "$options": "i"}})
        if existing_user:
            log.warning(f"Falha ao criar usuário: Email {input.email} já cadastrado.")
            raise Exception("Email já cadastrado")
        
        # O UserInputType não tem senha, então este é um usuário "não-login"
        user_data = {
            "name": input.name,
            "email": input.email,
            "age": input.age,
            "is_active": True, # Padrão
            "role": "user" # Padrão
        }
        
        try:
            user = User(**user_data)
            await user.save()
            log.info(f"Usuário criado com sucesso! ID: {user.id}")
            return UserType.from_model(user)
        except Exception as e:
            log.error(f"Erro ao salvar usuário no banco: {e}", exc_info=True)
            raise Exception(f"Erro no servidor ao salvar usuário: {e}")
    
    @strawberry.field
    async def update_user(self, id: str, input: UserInputType) -> Optional[UserType]:
        """Atualiza um usuário existente (não altera senha ou role)"""
        log.info(f"Tentando atualizar usuário ID: {id}")
        try:
            user = await User.get(ObjectId(id))
        except Exception:
            log.error(f"ID inválido ao atualizar usuário: {id}")
            raise Exception("ID de usuário inválido")
            
        if not user:
            log.warning(f"Usuário ID: {id} não encontrado para atualização.")
            return None
        
        # Mapeamento manual dos campos (mais seguro)
        user.name = input.name
        user.email = input.email
        user.age = input.age

        # Atualizar is_active se fornecido
        if input.is_active is not None:
            user.is_active = input.is_active
            log.info(f"Status is_active do usuário ID: {id} alterado para: {input.is_active}")

        user.updated_at = datetime.now()

        try:
            await user.save()
            log.info(f"Usuário ID: {id} atualizado com sucesso.")
            return UserType.from_model(user)
        except Exception as e:
            log.error(f"Erro ao salvar atualização do usuário ID {id}: {e}", exc_info=True)
            raise Exception(f"Erro no servidor ao salvar usuário: {e}")
    
    @strawberry.field
    async def delete_user(self, id: str) -> bool:
        """Remove um usuário"""
        log.info(f"Tentando deletar usuário ID: {id}")
        try:
            user = await User.get(ObjectId(id))
        except Exception:
            log.error(f"ID inválido ao deletar usuário: {id}")
            raise Exception("ID de usuário inválido")

        if user:
            try:
                await user.delete()
                log.info(f"Usuário ID: {id} deletado com sucesso.")
                return True
            except Exception as e:
                log.error(f"Erro ao deletar usuário ID {id} do banco: {e}", exc_info=True)
                raise Exception(f"Erro no servidor ao deletar usuário: {e}")
                
        log.warning(f"Usuário ID: {id} não encontrado para deleção.")
        return False