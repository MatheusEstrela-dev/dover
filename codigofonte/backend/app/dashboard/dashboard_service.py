"""
Serviço para processar dados do dashboard Streamlit
Implementa princípios SOLID e DRY
"""
import pandas as pd
from typing import Dict, List, Optional, Any
from datetime import datetime
import re
from app.models import Order, Product
from app.database import get_database


class DashboardDataProcessor:
    """
    Classe responsável por processar dados para o dashboard
    Segue o princípio da Responsabilidade Única (SRP)
    """
    
    def __init__(self):
        self.db = None
    
    async def get_database(self):
        """Lazy loading do banco de dados"""
        if self.db is None:
            self.db = await get_database()
        return self.db
    
    async def get_orders_data(self) -> List[Dict[str, Any]]:
        """Obtém dados dos pedidos do MongoDB"""
        try:
            orders = await Order.find_all().to_list()
            return [
                {
                    "id": str(order.id),
                    "numeroPedido": order.numeroPedido,
                    "idUsuario": order.idUsuario,
                    "dataPedido": order.dataPedido.isoformat() if order.dataPedido else None,
                    "itens": [
                        {
                            "nomeProduto": item.nomeProduto,
                            "quantidade": item.quantidade,
                            "precoUnitario": item.precoUnitario
                        } for item in order.itens
                    ] if order.itens else [],
                    "valorTotal": order.valorTotal,
                    "status": order.status,
                    "enderecoEntrega": {
                        "rua": order.enderecoEntrega.rua,
                        "cidade": order.enderecoEntrega.cidade,
                        "estado": order.enderecoEntrega.estado,
                        "cep": order.enderecoEntrega.cep
                    } if order.enderecoEntrega else None,
                    "created_at": order.created_at.isoformat(),
                    "updated_at": order.updated_at.isoformat()
                } for order in orders
            ]
        except Exception as e:
            print(f"Erro ao obter dados dos pedidos: {e}")
            return []
    
    def process_orders_for_dashboard(self, orders_data: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Processa dados dos pedidos para métricas do dashboard
        Segue o princípio DRY - reutiliza lógica de cálculo
        """
        if not orders_data:
            return self._get_empty_metrics()
        
        # Calcular métricas básicas
        total_pedidos = len(orders_data)
        pedidos_pagos = len([o for o in orders_data if 'pago' in o.get('status', '').lower()])
        pedidos_pendentes = len([o for o in orders_data if 'pendente' in o.get('status', '').lower()])
        
        # Calcular receita total
        receita_total = sum(
            float(o.get('valorTotal', 0)) for o in orders_data 
            if o.get('valorTotal') is not None
        )
        
        # Calcular percentuais
        taxa_aceite = (pedidos_pagos / total_pedidos * 100) if total_pedidos > 0 else 0
        eficiencia = ((total_pedidos - pedidos_pendentes) / total_pedidos * 100) if total_pedidos > 0 else 0
        
        return {
            "total_pedidos": total_pedidos,
            "pedidos_pagos": pedidos_pagos,
            "pedidos_pendentes": pedidos_pendentes,
            "receita_total": receita_total,
            "taxa_aceite": round(taxa_aceite, 1),
            "eficiencia": round(eficiencia, 1),
            "status_conexao": "online",
            "ultima_atualizacao": datetime.now().isoformat()
        }
    
    def _get_empty_metrics(self) -> Dict[str, Any]:
        """Retorna métricas vazias quando não há dados"""
        return {
            "total_pedidos": 0,
            "pedidos_pagos": 0,
            "pedidos_pendentes": 0,
            "receita_total": 0.0,
            "taxa_aceite": 0.0,
            "eficiencia": 0.0,
            "status_conexao": "offline",
            "ultima_atualizacao": datetime.now().isoformat()
        }
    
    async def get_analytics_data(self, orders_data: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Gera dados analíticos para gráficos
        Segue o princípio da Segregação de Interface (ISP)
        """
        if not orders_data:
            return {"categorias": [], "lojas": [], "produtos": []}
        
        # Análise por categoria (baseada nos itens dos pedidos)
        categorias = {}
        lojas = {}
        produtos = {}
        
        for order in orders_data:
            if order.get('itens'):
                for item in order['itens']:
                    # Simular categorias baseadas no nome do produto
                    categoria = self._extract_category_from_product(item.get('nomeProduto', ''))
                    categorias[categoria] = categorias.get(categoria, 0) + item.get('quantidade', 0)
                    
                    # Análise de produtos
                    produto = item.get('nomeProduto', '')
                    produtos[produto] = produtos.get(produto, 0) + item.get('quantidade', 0)
            
            # Análise por loja (baseada no endereço)
            if order.get('enderecoEntrega'):
                cidade = order['enderecoEntrega'].get('cidade', 'Desconhecida')
                lojas[cidade] = lojas.get(cidade, 0) + 1
        
        return {
            "categorias": [{"nome": k, "quantidade": v} for k, v in categorias.items()],
            "lojas": [{"nome": k, "pedidos": v} for k, v in lojas.items()],
            "produtos": [{"nome": k, "quantidade": v} for k, v in produtos.items()]
        }
    
    def _extract_category_from_product(self, product_name: str) -> str:
        """Extrai categoria do nome do produto usando heurística"""
        product_lower = product_name.lower()
        
        if any(word in product_lower for word in ['eletrônico', 'celular', 'computador', 'tablet']):
            return 'Eletrônicos'
        elif any(word in product_lower for word in ['roupa', 'camiseta', 'calça', 'vestido']):
            return 'Roupas'
        elif any(word in product_lower for word in ['livro', 'revista', 'papel']):
            return 'Livros'
        elif any(word in product_lower for word in ['casa', 'decoração', 'móvel']):
            return 'Casa e Decoração'
        else:
            return 'Outros'


class DashboardService:
    """
    Serviço principal do dashboard
    Implementa o padrão Facade para simplificar o acesso aos dados
    """
    
    def __init__(self):
        self.processor = DashboardDataProcessor()
    
    async def get_dashboard_metrics(self) -> Dict[str, Any]:
        """
        Retorna métricas completas do dashboard
        Método principal que orquestra todos os dados
        """
        try:
            # Obter dados dos pedidos
            orders_data = await self.processor.get_orders_data()
            
            # Processar métricas
            metrics = self.processor.process_orders_for_dashboard(orders_data)
            
            # Obter dados analíticos
            analytics = await self.processor.get_analytics_data(orders_data)
            
            return {
                "metrics": metrics,
                "analytics": analytics,
                "orders_count": len(orders_data),
                "last_updated": datetime.now().isoformat()
            }
        except Exception as e:
            print(f"Erro ao obter métricas do dashboard: {e}")
            return {
                "metrics": self.processor._get_empty_metrics(),
                "analytics": {"categorias": [], "lojas": [], "produtos": []},
                "orders_count": 0,
                "last_updated": datetime.now().isoformat(),
                "error": str(e)
            }
    
    async def get_streamlit_compatible_data(self) -> Dict[str, Any]:
        """
        Retorna dados compatíveis com o formato esperado pelo Streamlit
        Mantém compatibilidade com o dashboard existente
        """
        dashboard_data = await self.get_dashboard_metrics()
        
        # Converter para formato compatível com Streamlit
        return {
            "total_produtos": dashboard_data["metrics"]["total_pedidos"],
            "valor_total_estoque": dashboard_data["metrics"]["receita_total"],
            "categorias": dashboard_data["analytics"]["categorias"],
            "lojas": dashboard_data["analytics"]["lojas"],
            "produtos": dashboard_data["analytics"]["produtos"],
            "status_conexao": dashboard_data["metrics"]["status_conexao"],
            "ultima_sincronizacao": dashboard_data["last_updated"]
        }
