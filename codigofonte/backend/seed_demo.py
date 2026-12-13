#!/usr/bin/env python3
"""
Dados de exemplo para a demonstração pública do Dover.

Só popula quando a coleção de produtos está vazia, então pode rodar a cada boot sem
apagar nada. Não cria administrador: o admin vem de create_admin_user() no startup da
API, com a senha de ADMIN_PASSWORD. Com DEMO_PASSWORD definida, cria também uma conta
de visitante (DEMO_EMAIL, padrão demo@dover.com) com papel comum, para divulgar.
Os clientes usam e-mails @dover.demo para não colidir com essas contas no login.

Uso: python seed_demo.py (lê as mesmas variáveis de conexão do backend).
"""
import asyncio
import os
import random
from datetime import datetime, timedelta

from app.auth.auth import get_password_hash
from app.database import close_mongo_connection, connect_to_mongo
from app.models import EnderecoEntrega, Order, Product, ProductItem, Store, User, UserRole

LOJAS = [
    {"name": "Dover Savassi", "cep": "30140-071", "rua": "Rua Pernambuco", "numero": "1000", "cidade": "Belo Horizonte", "estado": "MG"},
    {"name": "Dover Paulista", "cep": "01310-100", "rua": "Avenida Paulista", "numero": "1578", "cidade": "São Paulo", "estado": "SP"},
    {"name": "Dover Botafogo", "cep": "22250-040", "rua": "Praia de Botafogo", "numero": "300", "cidade": "Rio de Janeiro", "estado": "RJ"},
    {"name": "Dover Batel", "cep": "80420-090", "rua": "Avenida do Batel", "numero": "1868", "cidade": "Curitiba", "estado": "PR"},
    {"name": "Dover Moinhos", "cep": "90570-020", "rua": "Rua Padre Chagas", "numero": "185", "cidade": "Porto Alegre", "estado": "RS"},
]

PRODUTOS = [
    ("Creme de hidratação", "Creme para hidratação da pele", 89.90, "Cosméticos", 80),
    ("Protetor solar FPS 50", "Proteção UVA e UVB, 200 ml", 64.90, "Cosméticos", 120),
    ("Roteador TP-Link M4", "Roteador Wi-Fi 6 mesh", 459.00, "Eletrônicos", 15),
    ("Fone Bluetooth", "Fone sem fio com cancelamento de ruído", 349.90, "Eletrônicos", 42),
    ("Carregador USB-C 65 W", "Carregador rápido GaN", 189.90, "Eletrônicos", 60),
    ("Playstation 5", "Console de videogame", 3999.00, "Gaming", 12),
    ("Controle DualSense", "Controle sem fio para PS5", 449.90, "Gaming", 30),
    ("Ração Premium para Cães", "Ração super premium, 15 kg", 289.90, "Pet", 50),
    ("Arranhador para gatos", "Arranhador com plataforma, 80 cm", 159.90, "Pet", 18),
    ("Cafeteira elétrica", "Cafeteira de filtro, 30 xícaras", 229.90, "Casa", 25),
    ("Jogo de panelas antiaderente", "Conjunto com 5 peças", 399.90, "Casa", 9),
    ("Tênis de corrida", "Tênis com amortecimento, unissex", 499.90, "Esporte", 35),
    ("Bicicleta aro 29", "Mountain bike com 21 marchas", 1899.00, "Esporte", 6),
    ("Smartwatch", "Relógio inteligente com GPS", 1299.00, "Eletrônicos", 22),
    ("Teclado mecânico", "Teclado ABNT2 com switches marrons", 379.90, "Gaming", 28),
    ("Shampoo antirresíduo", "Limpeza profunda, 300 ml", 39.90, "Cosméticos", 140),
    ("Kit de ferramentas", "Maleta com 110 peças", 249.90, "Casa", 3),
    ("Coleira com GPS", "Rastreador para pets à prova d'água", 219.90, "Pet", 0),
]

CLIENTES = [
    ("Ana Ribeiro", "ana.ribeiro@dover.demo", 29, ("Rua Grão Mogol, 512", "Belo Horizonte", "MG", "30310-010")),
    ("Bruno Carvalho", "bruno.carvalho@dover.demo", 41, ("Rua Augusta, 1450", "São Paulo", "SP", "01304-001")),
    ("Carla Mendes", "carla.mendes@dover.demo", 34, ("Rua Voluntários da Pátria, 89", "Rio de Janeiro", "RJ", "22270-000")),
    ("Diego Souza", "diego.souza@dover.demo", 25, ("Rua XV de Novembro, 700", "Curitiba", "PR", "80020-310")),
    ("Elisa Martins", "elisa.martins@dover.demo", 52, ("Avenida Afonso Pena, 2300", "Belo Horizonte", "MG", "30130-007")),
    ("Felipe Araújo", "felipe.araujo@dover.demo", 37, ("Rua Oscar Freire, 900", "São Paulo", "SP", "01426-001")),
    ("Gabriela Lima", "gabriela.lima@dover.demo", 31, ("Rua Fernandes Vieira, 410", "Porto Alegre", "RS", "90035-091")),
    ("Henrique Duarte", "henrique.duarte@dover.demo", 45, ("Rua Visconde de Pirajá, 330", "Rio de Janeiro", "RJ", "22410-002")),
]

# Status do enum OrderStatus (app/graphql/types/enums.py) que o front exibe
STATUS = ["pendente", "em_andamento", "enviado", "entregue", "cancelado"]
PESOS_DOS_STATUS = [3, 2, 3, 7, 1]
TOTAL_DE_PEDIDOS = 60
DIAS_DE_HISTORICO = 90


async def popular():
    await connect_to_mongo()
    try:
        if await Product.find_all().count() > 0:
            print("[seed_demo] já existem produtos no banco; nada a fazer.")
            return

        rng = random.Random(2026)
        agora = datetime.now()

        lojas = [Store(**dados) for dados in LOJAS]
        for loja in lojas:
            await loja.insert()

        produtos = [
            Product(name=nome, description=descricao, price=preco, category=categoria, stock=estoque)
            for nome, descricao, preco, categoria, estoque in PRODUTOS
        ]
        for produto in produtos:
            await produto.insert()

        # Conta de visitante para a demonstração pública (papel comum: vê tudo menos o RH).
        # Só é criada quando DEMO_PASSWORD está definida.
        senha_demo = os.getenv("DEMO_PASSWORD")
        if senha_demo:
            await User(
                name="Visitante Demo",
                email=os.getenv("DEMO_EMAIL", "demo@dover.com"),
                username="demo",
                hashed_password=get_password_hash(senha_demo),
                role=UserRole.USER,
                is_active=True,
            ).insert()

        clientes = []
        for nome, email, idade, endereco in CLIENTES:
            cliente = User(name=nome, email=email, age=idade)
            await cliente.insert()
            clientes.append((cliente, endereco))

        for n in range(1, TOTAL_DE_PEDIDOS + 1):
            cliente, (rua, cidade, estado, cep) = rng.choice(clientes)
            criado_em = agora - timedelta(days=rng.randint(0, DIAS_DE_HISTORICO), hours=rng.randint(0, 23), minutes=rng.randint(0, 59))
            itens = [
                ProductItem(produto=p.name, preco=p.price, quantidade=rng.randint(1, 3))
                for p in rng.sample(produtos, rng.randint(1, 3))
            ]
            pedido = Order(
                numeroPedido=f"ORD-{criado_em:%Y%m%d}-{n:03d}",
                user_id=cliente.id,
                store_id=rng.choice(lojas).id,
                products=itens,
                total_amount=round(sum(i.preco * i.quantidade for i in itens), 2),
                status=rng.choices(STATUS, weights=PESOS_DOS_STATUS)[0],
                enderecoEntrega=EnderecoEntrega(rua=rua, cidade=cidade, estado=estado, cep=cep),
                created_at=criado_em,
                updated_at=criado_em,
            )
            await pedido.insert()

        print(f"[seed_demo] {len(lojas)} lojas, {len(produtos)} produtos, {len(clientes)} clientes e {TOTAL_DE_PEDIDOS} pedidos criados.")
    finally:
        await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(popular())
