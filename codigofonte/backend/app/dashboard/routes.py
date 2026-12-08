"""
Rotas do Dashboard - Dados do MongoDB
"""

from fastapi import APIRouter, HTTPException
from app.models import Product, Order, User, Store
from typing import List, Dict, Any

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

# Rotas públicas para o dashboard mobile
public_router = APIRouter(prefix="/api", tags=["Dashboard Mobile"])


@router.get("/pedidos")
async def get_pedidos():
    """Buscar todos os pedidos do MongoDB"""
    try:
        pedidos = await Order.find_all().to_list()
        
        # Converter para formato JSON serializável
        pedidos_data = []
        for pedido in pedidos:
            pedidos_data.append({
                "id": str(pedido.id),
                "user_id": str(pedido.user_id) if pedido.user_id else None,
                "status": pedido.status,
                "total": float(pedido.total_amount) if pedido.total_amount else 0.0,
                "created_at": pedido.created_at.isoformat() if pedido.created_at else None,
                "items": [
                    {
                        "product_name": item.produto,
                        "quantity": item.quantidade,
                        "price": float(item.preco) if item.preco else 0.0
                    } for item in pedido.products
                ] if pedido.products else []
            })
        
        return pedidos_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao buscar pedidos: {str(e)}")


@router.get("/produtos")
async def get_produtos():
    """Buscar todos os produtos do MongoDB"""
    try:
        produtos = await Product.find_all().to_list()
        
        # Converter para formato JSON serializável
        produtos_data = []
        for produto in produtos:
            produtos_data.append({
                "id": str(produto.id),
                "name": produto.name,
                "description": produto.description,
                "price": float(produto.price) if produto.price else 0.0,
                "category": produto.category,
                "stock": produto.stock,
                "created_at": produto.created_at.isoformat() if produto.created_at else None
            })
        
        return produtos_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao buscar produtos: {str(e)}")


@router.get("/lojas")
async def get_lojas():
    """Buscar todas as lojas do MongoDB"""
    try:
        # Por enquanto, retornar dados mockados
        # Em uma implementação real, você teria um modelo Store
        lojas_data = [
            {
                "id": "1",
                "name": "Loja Central",
                "address": "Rua Principal, 123",
                "city": "São Paulo",
                "state": "SP",
                "status": "ativa"
            },
            {
                "id": "2", 
                "name": "Loja Norte",
                "address": "Av. Norte, 456",
                "city": "São Paulo",
                "state": "SP",
                "status": "ativa"
            }
        ]
        
        return lojas_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao buscar lojas: {str(e)}")


@router.get("/estoque")
async def get_estoque():
    """Buscar dados de estoque do MongoDB"""
    try:
        # Buscar produtos e calcular estoque total
        produtos = await Product.find_all().to_list()
        
        estoque_data = []
        for produto in produtos:
            estoque_data.append({
                "product_id": str(produto.id),
                "product_name": produto.name,
                "quantity": produto.stock,
                "category": produto.category,
                "status": "baixo" if produto.stock < 10 else "normal"
            })
        
        return estoque_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao buscar estoque: {str(e)}")


@router.get("/stats")
async def get_dashboard_stats():
    """Buscar estatísticas gerais do dashboard"""
    try:
        # Buscar dados do MongoDB
        pedidos = await Order.find_all().to_list()
        produtos = await Product.find_all().to_list()
        
        # Calcular estatísticas
        total_pedidos = len(pedidos)
        total_produtos = len(produtos)
        pedidos_pendentes = len([p for p in pedidos if p.status == "pendente"])
        produtos_baixo_estoque = len([p for p in produtos if p.stock < 10])
        estoque_total = sum(p.stock for p in produtos)
        
        stats = {
            "total_pedidos": total_pedidos,
            "total_produtos": total_produtos,
            "pedidos_pendentes": pedidos_pendentes,
            "produtos_baixo_estoque": produtos_baixo_estoque,
            "estoque_total": estoque_total,
            "lojas_ativas": 2,  # Mockado por enquanto
        }
        
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao buscar estatísticas: {str(e)}")


# ============= ROTAS PÚBLICAS PARA MOBILE =============

@public_router.get("/pedidos")
async def get_pedidos_public():
    """Buscar todos os pedidos do MongoDB - Rota pública"""
    try:
        pedidos = await Order.find_all().to_list()
        
        # Converter para formato JSON serializável
        pedidos_data = []
        for pedido in pedidos:
            pedidos_data.append({
                "id": str(pedido.id),
                "user_id": str(pedido.user_id) if pedido.user_id else None,
                "status": pedido.status,
                "total": float(pedido.total_amount) if pedido.total_amount else 0.0,
                "created_at": pedido.created_at.isoformat() if pedido.created_at else None,
                "items": [
                    {
                        "product_name": item.produto,
                        "quantity": item.quantidade,
                        "price": float(item.preco) if item.preco else 0.0
                    } for item in pedido.products
                ] if pedido.products else []
            })
        
        return pedidos_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao buscar pedidos: {str(e)}")


@public_router.get("/produtos")
async def get_produtos_public():
    """Buscar todos os produtos do MongoDB - Rota pública"""
    try:
        produtos = await Product.find_all().to_list()
        
        # Converter para formato JSON serializável
        produtos_data = []
        for produto in produtos:
            produtos_data.append({
                "id": str(produto.id),
                "name": produto.name,
                "description": produto.description,
                "price": float(produto.price) if produto.price else 0.0,
                "category": produto.category,
                "stock": produto.stock,
                "created_at": produto.created_at.isoformat() if produto.created_at else None
            })
        
        return produtos_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao buscar produtos: {str(e)}")


@public_router.get("/lojas")
async def get_lojas_public():
    """Buscar todas as lojas - Rota pública"""
    try:
        # Buscar lojas do MongoDB
        lojas = await Store.find_all().to_list()
        
        # Converter para formato JSON serializável
        lojas_data = []
        for loja in lojas:
            lojas_data.append({
                "id": str(loja.id),
                "name": loja.name,
                "address": f"{loja.rua}, {loja.numero}" if loja.numero else loja.rua,
                "city": loja.cidade,
                "state": loja.estado,
                "cep": loja.cep,
                "status": "ativa",
                "coordinates": {
                    "lat": -23.5505,  # Coordenadas de São Paulo (exemplo)
                    "lng": -46.6333
                }
            })
        
        # Se não houver lojas no MongoDB, retornar dados de exemplo
        if not lojas_data:
            lojas_data = [
                {
                    "id": "1",
                    "name": "Loja Central",
                    "address": "Rua Principal, 123",
                    "city": "São Paulo",
                    "state": "SP",
                    "cep": "01234-567",
                    "status": "ativa",
                    "coordinates": {
                        "lat": -23.5505,
                        "lng": -46.6333
                    }
                },
                {
                    "id": "2", 
                    "name": "Loja Norte",
                    "address": "Av. Norte, 456",
                    "city": "São Paulo",
                    "state": "SP",
                    "cep": "01234-568",
                    "status": "ativa",
                    "coordinates": {
                        "lat": -23.5205,
                        "lng": -46.6333
                    }
                },
                {
                    "id": "3",
                    "name": "Loja Sul",
                    "address": "Rua Sul, 789",
                    "city": "São Paulo",
                    "state": "SP",
                    "cep": "01234-569",
                    "status": "ativa",
                    "coordinates": {
                        "lat": -23.5805,
                        "lng": -46.6333
                    }
                }
            ]
        
        return lojas_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao buscar lojas: {str(e)}")


@public_router.get("/estoque")
async def get_estoque_public():
    """Buscar dados de estoque do MongoDB - Rota pública"""
    try:
        # Buscar produtos e calcular estoque total
        produtos = await Product.find_all().to_list()
        
        estoque_data = []
        for produto in produtos:
            estoque_data.append({
                "product_id": str(produto.id),
                "product_name": produto.name,
                "quantity": produto.stock,
                "category": produto.category,
                "status": "baixo" if produto.stock < 10 else "normal"
            })
        
        return estoque_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao buscar estoque: {str(e)}")


@public_router.get("/usuarios")
async def get_usuarios_public():
    """Buscar todos os usuários do MongoDB - Rota pública"""
    try:
        usuarios = await User.find_all().to_list()
        
        # Converter para formato JSON serializável
        usuarios_data = []
        for usuario in usuarios:
            usuarios_data.append({
                "id": str(usuario.id),
                "name": usuario.name,
                "email": usuario.email,
                "username": usuario.username,
                "age": usuario.age,
                "role": usuario.role,
                "is_active": usuario.is_active,
                "created_at": usuario.created_at.isoformat() if usuario.created_at else None
            })
        
        return usuarios_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao buscar usuários: {str(e)}")


# ============= CRUD PRODUTOS =============

@public_router.post("/produtos")
async def create_produto(produto_data: dict):
    """Criar novo produto - Rota pública"""
    try:
        from datetime import datetime
        
        produto = Product(
            name=produto_data.get("name"),
            description=produto_data.get("description", ""),
            price=float(produto_data.get("price", 0.0)),
            category=produto_data.get("category", ""),
            stock=int(produto_data.get("stock", 0)),
            created_at=datetime.now()
        )
        
        await produto.insert()
        
        return {
            "id": str(produto.id),
            "name": produto.name,
            "description": produto.description,
            "price": float(produto.price),
            "category": produto.category,
            "stock": produto.stock,
            "created_at": produto.created_at.isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao criar produto: {str(e)}")


@public_router.put("/produtos/{produto_id}")
async def update_produto(produto_id: str, produto_data: dict):
    """Atualizar produto - Rota pública"""
    try:
        from bson import ObjectId
        from datetime import datetime
        
        produto = await Product.get(ObjectId(produto_id))
        if not produto:
            raise HTTPException(status_code=404, detail="Produto não encontrado")
        
        # Atualizar campos
        if "name" in produto_data:
            produto.name = produto_data["name"]
        if "description" in produto_data:
            produto.description = produto_data["description"]
        if "price" in produto_data:
            produto.price = float(produto_data["price"])
        if "category" in produto_data:
            produto.category = produto_data["category"]
        if "stock" in produto_data:
            produto.stock = int(produto_data["stock"])
        
        produto.updated_at = datetime.now()
        await produto.save()
        
        return {
            "id": str(produto.id),
            "name": produto.name,
            "description": produto.description,
            "price": float(produto.price),
            "category": produto.category,
            "stock": produto.stock,
            "created_at": produto.created_at.isoformat(),
            "updated_at": produto.updated_at.isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao atualizar produto: {str(e)}")


@public_router.delete("/produtos/{produto_id}")
async def delete_produto(produto_id: str):
    """Deletar produto - Rota pública"""
    try:
        from bson import ObjectId
        
        produto = await Product.get(ObjectId(produto_id))
        if not produto:
            raise HTTPException(status_code=404, detail="Produto não encontrado")
        
        await produto.delete()
        
        return {"message": "Produto deletado com sucesso"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao deletar produto: {str(e)}")


# ============= CRUD ESTOQUE =============

@public_router.put("/estoque/{produto_id}")
async def update_estoque(produto_id: str, estoque_data: dict):
    """Atualizar estoque de produto - Rota pública"""
    try:
        from bson import ObjectId
        from datetime import datetime
        
        produto = await Product.get(ObjectId(produto_id))
        if not produto:
            raise HTTPException(status_code=404, detail="Produto não encontrado")
        
        # Atualizar apenas o estoque
        if "quantity" in estoque_data:
            produto.stock = int(estoque_data["quantity"])
        
        produto.updated_at = datetime.now()
        await produto.save()
        
        return {
            "id": str(produto.id),
            "name": produto.name,
            "stock": produto.stock,
            "status": "baixo" if produto.stock < 10 else "normal",
            "updated_at": produto.updated_at.isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao atualizar estoque: {str(e)}")


@public_router.post("/estoque/ajuste")
async def ajustar_estoque(ajuste_data: dict):
    """Ajustar estoque de produto - Rota pública"""
    try:
        from bson import ObjectId
        from datetime import datetime
        
        produto_id = ajuste_data.get("product_id")
        quantidade = ajuste_data.get("quantity", 0)
        operacao = ajuste_data.get("operation", "add")  # add, subtract, set
        
        produto = await Product.get(ObjectId(produto_id))
        if not produto:
            raise HTTPException(status_code=404, detail="Produto não encontrado")
        
        # Aplicar operação no estoque
        if operacao == "add":
            produto.stock += int(quantidade)
        elif operacao == "subtract":
            produto.stock -= int(quantidade)
        elif operacao == "set":
            produto.stock = int(quantidade)
        
        # Garantir que o estoque não seja negativo
        if produto.stock < 0:
            produto.stock = 0
        
        produto.updated_at = datetime.now()
        await produto.save()
        
        return {
            "id": str(produto.id),
            "name": produto.name,
            "stock": produto.stock,
            "status": "baixo" if produto.stock < 10 else "normal",
            "operation": operacao,
            "quantity": quantidade,
            "updated_at": produto.updated_at.isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao ajustar estoque: {str(e)}")