"""
Mutations de Produtos - Sistema Dover ERP (Versão Robusta)
"""

import strawberry
from typing import Optional
from datetime import datetime
from bson import ObjectId
from app.models import Product
from ..types import ProductType, ProductInputType

@strawberry.type
class ProductMutations:
    """Mutations relacionadas a produtos"""
    
    @strawberry.field
    async def create_product(self, input: ProductInputType) -> ProductType:
        """Cria um novo produto"""
        
        # Mapeamento manual e robusto.
        # Isso ignora campos extras e garante que os tipos estão corretos.
        product_data = {
            "name": input.name,
            "price": input.price,
            "category": input.category,
            "stock": input.stock,
            # 'description' é opcional
            "description": input.description if input.description is not None else None
        }
        
        # Remove a descrição se for None para não salvar no DB
        if product_data["description"] is None:
            del product_data["description"]

        product = Product(**product_data)
        await product.save()
        return ProductType.from_model(product)
    
    @strawberry.field
    async def update_product(self, id: str, input: ProductInputType) -> Optional[ProductType]:
        """Atualiza um produto existente"""
        product = await Product.get(ObjectId(id))
        if not product:
            return None
        
        # Mapeamento manual para atualização
        # Isso garante que apenas os campos do input sejam atualizados
        product.name = input.name
        product.price = input.price
        product.category = input.category
        product.stock = input.stock
        
        if input.description is not None:
            product.description = input.description
            
        product.updated_at = datetime.now()
        await product.save()
        return ProductType.from_model(product)
    
    @strawberry.field
    async def delete_product(self, id: str) -> bool:
        """Remove um produto"""
        product = await Product.get(ObjectId(id))
        if product:
            await product.delete()
            return True
        return False