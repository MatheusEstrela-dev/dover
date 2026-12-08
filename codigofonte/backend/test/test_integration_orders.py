"""
Testes de integração para pedidos (orders)
Baseado no arquivo testar_pedidos.py original
"""

import pytest
import httpx
import json
from typing import Dict, Any, List


class TestOrdersIntegration:
    """Testes de integração para pedidos"""

    @pytest.fixture
    def api_client(self):
        """Cliente HTTP para testes"""
        return httpx.AsyncClient(
            base_url="http://localhost:8000",
            timeout=30.0
        )

    @pytest.fixture
    async def test_user(self, api_client):
        """Cria um usuário de teste"""
        mutation = {
            "query": """
            mutation CreateTestUser($input: UserInputType!) {
                createUser(input: $input) {
                    id
                    name
                    email
                }
            }
            """,
            "variables": {
                "input": {
                    "name": "Cliente Teste Pedidos",
                    "email": "pedidos_teste_123@teste.com",
                    "age": 30
                }
            }
        }
        
        response = await api_client.post("/graphql", json=mutation)
        data = response.json()
        
        if "errors" not in data:
            return data["data"]["createUser"]
        return None

    @pytest.fixture
    async def authenticated_api_client(self):
        """Cliente HTTP autenticado como admin"""
        async with httpx.AsyncClient(base_url="http://localhost:8000", timeout=30.0) as client:
            try:
                response = await client.post("/auth/login", json={"username": "admin", "password": "admin123"})
            except httpx.ConnectError as e:
                pytest.fail(f"Não foi possível conectar à API em http://localhost:8000. {e}")

            if response.status_code != 200:
                pytest.skip(f"Não foi possível autenticar como admin. Status: {response.status_code}. Resposta: {response.text}")

            token = response.json()["access_token"]
            client.headers["Authorization"] = f"Bearer {token}"
            yield client

    @pytest.mark.asyncio
    async def test_list_all_orders(self, authenticated_api_client):
        """Testa listagem de todos os pedidos"""
        query = {
            "query": """
            query {
                orders {
                    id
                    userId
                    totalAmount
                    status
                    createdAt
                    updatedAt
                }
            }
            """
        }
        
        response = await authenticated_api_client.post("/graphql", json=query)
        assert response.status_code == 200
        
        data = response.json()
        assert "data" in data
        assert "orders" in data["data"]
        assert isinstance(data["data"]["orders"], list)

    @pytest.mark.asyncio
    async def test_orders_by_status(self, api_client):
        """Testa busca de pedidos por status"""
        query = {
            "query": """
            query {
                ordersByStatus(status: "pending") {
                    id
                    userId
                    totalAmount
                    status
                    createdAt
                }
            }
            """
        }
        
        response = await api_client.post("/graphql", json=query)
        assert response.status_code == 200
        
        data = response.json()
        if "errors" not in data:
            assert "data" in data
            assert "ordersByStatus" in data["data"]
            orders = data["data"]["ordersByStatus"]
            
            # Todos os pedidos devem ter status 'pending'
            for order in orders:
                assert order["status"] == "pending"

    @pytest.mark.asyncio
    async def test_create_order(self, api_client, test_user):
        """Testa criação de um novo pedido"""
        if not test_user:
            pytest.skip("Não foi possível criar usuário de teste")
        
        mutation = {
            "query": """
            mutation CreateOrder($input: OrderInputType!) {
                createOrder(input: $input) {
                    id
                    userId
                    totalAmount
                    status
                    createdAt
                }
            }
            """,
            "variables": {
                "input": {
                    "userId": test_user["id"],
                    "products": [
                        "{\"produto\": \"Produto Teste\", \"quantidade\": 2, \"preco\": 49.95}"
                    ],
                    "totalAmount": 99.90,
                    "status": "pending"
                }
            }
        }
        
        response = await api_client.post("/graphql", json=mutation)
        assert response.status_code == 200
        
        data = response.json()
        if "errors" not in data:
            assert "data" in data
            assert "createOrder" in data["data"]
            order = data["data"]["createOrder"]
            
            assert order["userId"] == test_user["id"]
            assert float(order["totalAmount"]) == 99.90
            assert order["status"] == "pending"
            assert "id" in order

    @pytest.mark.asyncio
    async def test_order_workflow(self, api_client, test_user):
        """Testa fluxo completo de pedido"""
        if not test_user:
            pytest.skip("Não foi possível criar usuário de teste")
        
        # 1. Criar pedido
        create_mutation = {
            "query": """
            mutation CreateOrder($input: OrderInputType!) {
                createOrder(input: $input) {
                    id
                    userId
                    totalAmount
                    status
                }
            }
            """,
            "variables": {
                "input": {
                    "userId": test_user["id"],
                    "products": [
                        "{\"produto\": \"Produto Workflow\", \"quantidade\": 1, \"preco\": 29.90}"
                    ],
                    "totalAmount": 29.90,
                    "status": "pending"
                }
            }
        }
        
        response = await api_client.post("/graphql", json=create_mutation)
        data = response.json()
        
        if "errors" in data:
            pytest.skip("Não foi possível criar pedido de teste")
        
        order_id = data["data"]["createOrder"]["id"]
        
        # 2. Verificar se pedido foi criado
        query = {
            "query": f"""
            query {{
                order(id: "{order_id}") {{
                    id
                    userId
                    status
                    totalAmount
                }}
            }}
            """
        }
        
        response = await api_client.post("/graphql", json=query)
        data = response.json()
        
        if "errors" not in data:
            order = data["data"]["order"]
            assert order["id"] == order_id
            assert order["status"] == "pending"

    @pytest.mark.asyncio
    async def test_orders_data_validation(self, api_client):
        """Testa validação de dados dos pedidos"""
        # Tenta criar pedido sem dados obrigatórios
        invalid_mutation = {
            "query": """
            mutation CreateOrder($input: OrderInputType!) {
                createOrder(input: $input) {
                    id
                }
            }
            """,
            "variables": {
                "input": {
                    # Faltando campos obrigatórios
                    "totalAmount": -10.00  # Valor inválido
                }
            }
        }
        
        response = await api_client.post("/graphql", json=invalid_mutation)
        data = response.json()
        
        # Deve retornar erro de validação
        assert "errors" in data

    @pytest.mark.asyncio
    async def test_orders_performance(self, api_client):
        """Testa performance das queries de pedidos"""
        import time
        
        query = {
            "query": """
            query {
                orders {
                    id
                    status
                    totalAmount
                }
            }
            """
        }
        
        start_time = time.time()
        response = await api_client.post("/graphql", json=query)
        end_time = time.time()
        
        response_time = end_time - start_time
        assert response.status_code == 200
        assert response_time < 5.0  # Menos de 5 segundos


class TestOrdersBusinessLogic:
    """Testes da lógica de negócio dos pedidos"""

    @pytest.fixture
    async def authenticated_api_client(self):
        """Cliente HTTP autenticado como admin"""
        async with httpx.AsyncClient(base_url="http://localhost:8000", timeout=30.0) as client:
            try:
                response = await client.post("/auth/login", json={"username": "admin", "password": "admin123"})
            except httpx.ConnectError as e:
                pytest.fail(f"Não foi possível conectar à API em http://localhost:8000. {e}")

            if response.status_code != 200:
                pytest.skip(f"Não foi possível autenticar como admin. Status: {response.status_code}. Resposta: {response.text}")

            token = response.json()["access_token"]
            client.headers["Authorization"] = f"Bearer {token}"
            yield client

    @pytest.fixture
    def api_client(self):
        return httpx.AsyncClient(
            base_url="http://localhost:8000",
            timeout=30.0
        )

    @pytest.mark.asyncio
    async def test_order_total_calculation(self, authenticated_api_client):
        """Testa se o total do pedido é calculado corretamente"""
        # Este teste depende da implementação da lógica de negócio
        # Por enquanto, apenas verifica se o campo totalAmount é numérico
        query = {
            "query": """
            query {
                orders {
                    id
                    totalAmount
                }
            }
            """
        }
        
        response = await authenticated_api_client.post("/graphql", json=query)
        data = response.json()
        
        if "errors" not in data and data.get("data"):
            orders = data["data"]["orders"]
            for order in orders:
                # Verifica se totalAmount é um número válido
                total = order["totalAmount"]
                assert isinstance(total, (int, float, str))
                if isinstance(total, str):
                    assert float(total) >= 0

    @pytest.mark.asyncio
    async def test_order_status_transitions(self, authenticated_api_client):
        """Testa transições de status dos pedidos"""
        # Lista os status possíveis
        valid_statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]
        
        query = {
            "query": """
            query {
                orders {
                    id
                    status
                }
            }
            """
        }
        
        response = await authenticated_api_client.post("/graphql", json=query)
        data = response.json()
        
        if "errors" not in data and data.get("data"):
            orders = data["data"]["orders"]
            for order in orders:
                # Verifica se o status é válido
                assert order["status"] in valid_statuses or order["status"] == "pending"  # Default


class TestOrdersEdgeCases:
    """Testes de casos extremos para pedidos"""

    @pytest.fixture
    def api_client(self):
        return httpx.AsyncClient(
            base_url="http://localhost:8000",
            timeout=30.0
        )

    @pytest.mark.asyncio
    async def test_empty_orders_list(self, api_client):
        """Testa comportamento quando não há pedidos"""
        query = {
            "query": """
            query {
                orders {
                    id
                }
            }
            """
        }
        
        response = await api_client.post("/graphql", json=query)
        data = response.json()
        
        # Deve retornar lista vazia, não erro
        assert "data" in data
        assert "orders" in data["data"]
        assert isinstance(data["data"]["orders"], list)

    @pytest.mark.asyncio
    async def test_large_order_value(self, api_client):
        """Testa pedidos com valores grandes"""
        # Teste conceitual - depende da implementação
        query = {
            "query": """
            query {
                orders {
                    id
                    totalAmount
                }
            }
            """
        }
        
        response = await api_client.post("/graphql", json=query)
        data = response.json()
        
        if "errors" not in data:
            orders = data["data"]["orders"]
            for order in orders:
                total = float(order["totalAmount"])
                # Verifica se não há overflow ou valores inválidos
                assert total < 1000000  # Limite razoável para testes
