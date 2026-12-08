#!/usr/bin/env python3
"""
Script para verificar status dos pedidos no banco
"""

import requests
import json

def check_order_status():
    """Verifica os status dos pedidos"""
    
    url = "http://localhost:8000/api/pedidos"
    response = requests.get(url)
    
    if response.status_code == 200:
        orders = response.json()
        print(f"Total de pedidos: {len(orders)}")
        
        status_set = set()
        for order in orders:
            status = order.get('status', 'N/A')
            status_set.add(status)
            print(f"Pedido {order['id'][:8]}... - Status: '{status}'")
        
        print(f"\nStatus únicos encontrados: {list(status_set)}")
        
        # Verificar se há caracteres especiais
        for status in status_set:
            print(f"Status '{status}' - bytes: {status.encode('utf-8')}")
    else:
        print(f"Erro: {response.status_code}")

if __name__ == "__main__":
    check_order_status()
