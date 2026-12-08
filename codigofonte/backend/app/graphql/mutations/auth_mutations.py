"""
Mutations de Autenticação - Sistema Dover ERP (Debug Pós-Save)
"""

import strawberry
import logging
import re
from typing import Optional
from datetime import datetime
from bson import ObjectId
from app.models import User, UserRole
from app.auth.auth import verify_password, get_password_hash, create_access_token
from ..types import AuthResponse, UserType, LoginInput, RegisterInput

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@strawberry.type
class AuthMutations:
    """Mutations relacionadas à autenticação"""

    @strawberry.field
    async def login(self, input: LoginInput) -> AuthResponse:
        """Autentica um usuário e retorna token JWT"""
        # ... (código do login sem alterações) ...
        try:
            login_identifier = input.username.strip()
            regex = re.compile(f'^{re.escape(login_identifier)}$', re.IGNORECASE)
            user = await User.find_one({
                "$or": [
                    {"username": regex},
                    {"email": regex}
                ]
            })

            if not user or not user.hashed_password:
                logger.warning(f"Tentativa de login falhou (usuário não encontrado ou sem hash): {login_identifier}")
                raise Exception("Credenciais inválidas")

            if not verify_password(input.password, user.hashed_password):
                logger.warning(f"Tentativa de login falhou (senha incorreta): {login_identifier}")
                raise Exception("Credenciais inválidas")

            if not user.is_active:
                logger.warning(f"Tentativa de login falhou (usuário inativo): {login_identifier}")
                raise Exception("Usuário inativo")

            # --- Debug Pós-Autenticação ---
            logger.info(f"Usuário {user.email} autenticado. Tentando criar token...")
            try:
                 access_token = create_access_token(
                     data={"sub": str(user.id), "role": user.role.value}
                 )
                 logger.info(f"Token criado com sucesso para {user.email}.")
            except Exception as token_error:
                 logger.error(f"ERRO AO CRIAR TOKEN para {user.email}: {token_error}", exc_info=True)
                 raise Exception(f"Erro interno ao gerar token de acesso: {token_error}")

            logger.info(f"Tentando converter usuário {user.email} para UserType...")
            try:
                 user_gql = UserType.from_model(user)
                 logger.info(f"Conversão para UserType bem-sucedida para {user.email}.")
            except Exception as model_error:
                 logger.error(f"ERRO AO CONVERTER MODELO para {user.email}: {model_error}", exc_info=True)
                 raise Exception(f"Erro interno ao processar dados do usuário: {model_error}")
            # --- Fim Debug ---


            logger.info(f"Retornando AuthResponse para {user.email}")
            return AuthResponse(
                accessToken=access_token,
                tokenType="bearer",
                user=user_gql # Usar o objeto já convertido
            )
        except Exception as e:
            # Apenas loga se não for um erro já logado nos blocos try/except internos
            if "Erro interno ao gerar token" not in str(e) and "Erro interno ao processar dados" not in str(e):
                 logger.error(f"Erro durante o login para {input.username}: {e}", exc_info=True)
            raise e # Re-lança a exceção original


    @strawberry.field
    async def register(self, input: RegisterInput) -> AuthResponse:
        """Registra um novo usuário"""
        email_to_register = input.email.strip().lower()
        logger.info(f"Tentativa de registro para email: {email_to_register}")

        try:
            email_regex = re.compile(f'^{re.escape(email_to_register)}$', re.IGNORECASE)
            existing_user = await User.find_one({"email": email_regex})

            if existing_user:
                logger.warning(
                    f"Tentativa de registro falhou (email já existe): {email_to_register}. "
                    f"Usuário encontrado no DB com ID: {existing_user.id}"
                 )
                raise Exception("Email já cadastrado")

            username_to_save = getattr(input, 'username', None)
            if username_to_save:
                 username_to_save = username_to_save.strip()
                 username_regex = re.compile(f'^{re.escape(username_to_save)}$', re.IGNORECASE)
                 existing_username = await User.find_one({"username": username_regex})
                 if existing_username:
                      logger.warning(f"Tentativa de registro falhou (username já existe): {username_to_save}. ID: {existing_username.id}")
                      raise Exception("Nome de usuário já cadastrado")

            hashed_password = get_password_hash(input.password)
            user_data = {
                "name": input.name.strip(),
                "email": email_to_register,
                "username": username_to_save,
                "hashed_password": hashed_password,
                "age": getattr(input, 'age', None),
                "role": UserRole(input.role.value),
                "is_active": True
            }
            user = User(**user_data)

            try:
                logger.info(f"Tentando salvar novo usuário: {user.email}")
                await user.save()
                logger.info(f"Usuário salvo com sucesso! ID: {user.id}, Email: {user.email}")
            except Exception as db_error:
                logger.error(f"ERRO AO SALVAR NO BANCO para {user.email}: {db_error}", exc_info=True)
                raise Exception(f"Erro interno ao salvar usuário no banco de dados: {db_error}")

            # ==================================================
            # ADICIONADO DEBUG PÓS-SAVE
            # ==================================================
            logger.info(f"Usuário {user.email} salvo. Tentando criar token...")
            try:
                access_token = create_access_token(
                    data={"sub": str(user.id), "role": user.role.value}
                )
                logger.info(f"Token criado com sucesso para {user.email}.")
            except Exception as token_error:
                logger.error(f"ERRO AO CRIAR TOKEN para {user.email} APÓS REGISTRO: {token_error}", exc_info=True)
                # Mesmo que o token falhe, podemos tentar retornar o usuário, mas sem token
                # Ou lançar uma exceção específica
                raise Exception(f"Erro interno ao gerar token de acesso após registro: {token_error}")

            logger.info(f"Tentando converter usuário {user.email} para UserType...")
            try:
                 user_gql = UserType.from_model(user)
                 logger.info(f"Conversão para UserType bem-sucedida para {user.email}.")
            except Exception as model_error:
                 logger.error(f"ERRO AO CONVERTER MODELO para {user.email} APÓS REGISTRO: {model_error}", exc_info=True)
                 raise Exception(f"Erro interno ao processar dados do usuário após registro: {model_error}")
            # ==================================================
            # FIM DO DEBUG PÓS-SAVE
            # ==================================================

            logger.info(f"Retornando AuthResponse para {user.email}")
            return AuthResponse(
                accessToken=access_token,
                tokenType="bearer",
                user=user_gql # Usar o objeto já convertido
            )
        except Exception as e:
            # Apenas loga se não for um erro já logado nos blocos try/except internos
             if ("Erro interno ao salvar usuário" not in str(e) and
                 "Email já cadastrado" not in str(e) and
                 "Nome de usuário já cadastrado" not in str(e) and
                 "Erro interno ao gerar token" not in str(e) and
                 "Erro interno ao processar dados" not in str(e)):
                  logger.error(f"Erro durante o registro para {getattr(input,'email','N/A')}: {e}", exc_info=True)
             raise e # Re-lança a exceção original


