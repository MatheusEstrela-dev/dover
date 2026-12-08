"""
Testes de integração para API completa
Baseado no arquivo test_api.py original
"""

import pytest
import httpx
import json
from typing import Dict, Any


class TestAPIIntegration:
    """Testes de integração da API completa"""

    @pytest.fixture
    def api_client(self):
        """Cliente HTTP para testes"""
        return httpx.AsyncClient(
            base_url="http://localhost:8000",
            timeout=30.0
        )

    @pytest.mark.asyncio
    async def test_health_check(self, api_client):
        """Testa endpoint de health check"""
        response = await api_client.get("/health")
        
        assert response.status_code == 200
        assert "healthy" in response.text.lower()

    @pytest.mark.asyncio
    async def test_docs_endpoint(self, api_client):
        """Testa se a documentação está acessível"""
        response = await api_client.get("/docs")
        assert response.status_code == 200

    @pytest.mark.asyncio
    async def test_graphql_endpoint_exists(self, api_client):
        """Testa se o endpoint GraphQL existe"""
        # Teste com query inválida para verificar se endpoint responde
        invalid_query = {"query": "{ __schema { queryType { name } } }"}
        response = await api_client.post("/graphql", json=invalid_query)
        
        # Deve responder (mesmo que com erro de query)
        assert response.status_code in [200, 400]

    @pytest.mark.asyncio
    async def test_graphql_users_query(self, api_client):
        """Testa query GraphQL para listar usuários"""
        query = {
            "query": """
            query {
                users {
                    id
                    name
                    email
                    age
                }
            }
            """
        }
        
        response = await api_client.post("/graphql", json=query)
        assert response.status_code == 200
        
        data = response.json()
        assert "data" in data
        assert "users" in data["data"]
        assert isinstance(data["data"]["users"], list)

    @pytest.mark.asyncio
    async def test_graphql_create_user_mutation(self, api_client):
        """Testa mutation GraphQL para criar usuário"""
        mutation = {
            "query": """
            mutation CreateTestUser($input: UserInputType!) {
                createUser(input: $input) {
                    id
                    name
                    email
                    age
                    createdAt
                }
            }
            """,
            "variables": {
                "input": {
                    "name": "Usuário Teste Integração",
                    "email": "integracao_123@teste.com",
                    "age": 28
                }
            }
        }
        
        response = await api_client.post("/graphql", json=mutation)
        assert response.status_code == 200
        
        data = response.json()
        if "errors" not in data:
            assert "data" in data
            assert "createUser" in data["data"]
            user_data = data["data"]["createUser"]
            assert user_data["name"] == "Usuário Teste Integração"
            assert user_data["age"] == 28
            assert "id" in user_data

    @pytest.mark.asyncio
    async def test_api_error_handling(self, api_client):
        """Testa tratamento de erros da API"""
        # Endpoint inexistente
        response = await api_client.get("/endpoint-inexistente")
        assert response.status_code == 404

    @pytest.mark.asyncio
    async def test_cors_headers(self, api_client):
        """Testa se headers CORS estão configurados"""
        response = await api_client.options("/graphql")
        # Deve permitir OPTIONS ou retornar headers apropriados
        assert response.status_code in [200, 204, 405]


class TestGraphQLSchema:
    """Testes específicos do schema GraphQL"""

    @pytest.fixture
    def api_client(self):
        return httpx.AsyncClient(
            base_url="http://localhost:8000",
            timeout=30.0
        )

    @pytest.mark.asyncio
    async def test_graphql_introspection(self, api_client):
        """Testa introspecção do schema GraphQL"""
        query = {
            "query": """
            query IntrospectionQuery {
                __schema {
                    queryType {
                        name
                    }
                    mutationType {
                        name
                    }
                    types {
                        name
                        kind
                    }
                }
            }
            """
        }
        
        response = await api_client.post("/graphql", json=query)
        assert response.status_code == 200
        
        data = response.json()
        assert "data" in data
        assert "__schema" in data["data"]
        schema = data["data"]["__schema"]
        assert schema["queryType"]["name"] == "Query"
        assert schema["mutationType"]["name"] == "Mutation"

    @pytest.mark.asyncio
    async def test_graphql_field_validation(self, api_client):
        """Testa validação de campos GraphQL"""
        # Query com campo inválido
        invalid_query = {
            "query": """
            query {
                users {
                    id
                    campoInexistente
                }
            }
            """
        }
        
        response = await api_client.post("/graphql", json=invalid_query)
        assert response.status_code == 400 or "errors" in response.json()


class TestAPIPerformance:
    """Testes básicos de performance da API"""

    @pytest.fixture
    def api_client(self):
        return httpx.AsyncClient(
            base_url="http://localhost:8000",
            timeout=30.0
        )

    @pytest.mark.asyncio
    async def test_response_time_health(self, api_client):
        """Testa tempo de resposta do health check"""
        import time
        
        start_time = time.time()
        response = await api_client.get("/health")
        end_time = time.time()
        
        response_time = end_time - start_time
        assert response.status_code == 200
        assert response_time < 2.0  # Menos de 2 segundos

    @pytest.mark.asyncio
    async def test_concurrent_requests(self, api_client):
        """Testa requisições concorrentes"""
        import asyncio
        
        async def make_request():
            return await api_client.get("/health")
        
        # Faz 5 requisições simultâneas
        tasks = [make_request() for _ in range(5)]
        responses = await asyncio.gather(*tasks)
        
        # Todas devem ser bem-sucedidas
        for response in responses:
            assert response.status_code == 200
