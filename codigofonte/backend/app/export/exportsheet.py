import io
import pandas as pd
from datetime import datetime
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.models import Order, Product

router = APIRouter()

@router.get("/pedidos", response_description="Exporta todos os pedidos para uma planilha Excel")
async def exportar_pedidos_planilha():
    try:
        lista_de_pedidos = await Order.find_all().to_list()

        if not lista_de_pedidos:
            raise HTTPException(status_code=404, detail="Nenhum pedido encontrado para exportar.")
        
        pedidos_para_planilha = []
        for pedido in lista_de_pedidos:
            
            produtos_formatados = []
            if pedido.products:
                for produto in pedido.products:
                    nome = produto.nomeProduto if hasattr(produto, 'nomeProduto') else 'Produto s/ nome'
                    qtd = produto.quantidade if hasattr(produto, 'quantidade') else 0
                    produtos_formatados.append(f"{nome} (x{qtd})")
            
            produtos_str = ", ".join(produtos_formatados) if produtos_formatados else "Nenhum produto"

            endereco_str = "Endereço não informado"
            if pedido.enderecoEntrega:
                end = pedido.enderecoEntrega
                rua = end.rua if hasattr(end, 'rua') else ''
                num = end.numero if hasattr(end, 'numero') else 's/n'
                cidade = end.cidade if hasattr(end, 'cidade') else ''
                estado = end.estado if hasattr(end, 'estado') else ''
                cep = end.cep if hasattr(end, 'cep') else ''
                endereco_str = f"{rua}, {num} - {cidade}/{estado} - CEP: {cep}"

            pedidos_para_planilha.append({
                'ID do Pedido': str(pedido.id),
                'ID do Usuário': str(pedido.user_id) if pedido.user_id else "N/A",
                'Produtos': produtos_str,
                'Valor Total': pedido.total_amount,
                'Status': pedido.status,
                'Endereço de Entrega': endereco_str,
                'Data de Criação': pedido.created_at.strftime('%d/%m/%Y %H:%M') if pedido.created_at else "N/A",
                'Última Atualização': pedido.updated_at.strftime('%d/%m/%Y %H:%M') if pedido.updated_at else "N/A",
            })

        df = pd.DataFrame(pedidos_para_planilha)
        
        output = io.BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Pedidos')
        
        output.seek(0) 

        headers = {
            'Content-Disposition': 'attachment; filename="relatorio_pedidos.xlsx"'
        }
        
        return StreamingResponse(
            output, 
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", 
            headers=headers
        )

    except Exception as e:
        print(f"ERRO AO EXPORTAR PEDIDOS: {e}")
        raise HTTPException(status_code=500, detail="Ocorreu um erro interno ao gerar a planilha.")


@router.get("/produtos", response_description="Exporta todos os produtos para uma planilha Excel")
async def exportar_produtos_planilha():

    try:
        lista_de_produtos = await Product.find_all().to_list()

        if not lista_de_produtos:
            raise HTTPException(status_code=404, detail="Nenhum produto encontrado para exportar.")

        produtos_para_planilha = []
        for produto in lista_de_produtos:
            produtos_para_planilha.append({
                'ID do Produto': str(produto.id),
                'Nome': produto.name if hasattr(produto, 'name') else 'N/A',
                'Descrição': produto.description if hasattr(produto, 'description') else 'N/A',
                'Preço (R$)': produto.price if hasattr(produto, 'price') else 0.0,
                'Estoque': produto.stock if hasattr(produto, 'stock') else 0
            })

        df = pd.DataFrame(produtos_para_planilha)
        
        output = io.BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Produtos')
        
        output.seek(0) 

        headers = {
            'Content-Disposition': 'attachment; filename="relatorio_produtos.xlsx"'
        }
        
        return StreamingResponse(
            output, 
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", 
            headers=headers
        )

    except Exception as e:
        print(f"ERRO AO EXPORTAR PRODUTOS: {e}")
        raise HTTPException(status_code=500, detail="Ocorreu um erro interno ao gerar a planilha de produtos.")



@router.get("/rotas", response_description="Exporta todas as rotas para uma planilha Excel")
async def exportar_rotas_planilha():
    try:
        lista_de_pedidos = await Order.find_all().to_list()

        if not lista_de_pedidos:
            raise HTTPException(status_code=404, detail="Nenhum pedido encontrado para gerar rotas.")
        
        # Agrupar pedidos por cidade/região para formar rotas
        rotas_dict = {}
        for pedido in lista_de_pedidos:
            if pedido.enderecoEntrega:
                cidade = pedido.enderecoEntrega.cidade
                estado = pedido.enderecoEntrega.estado
                chave_rota = f"{cidade}-{estado}"
                
                if chave_rota not in rotas_dict:
                    rotas_dict[chave_rota] = {
                        'cidade': cidade,
                        'estado': estado,
                        'pedidos': [],
                        'total_pedidos': 0,
                        'valor_total': 0
                    }
                
                rotas_dict[chave_rota]['pedidos'].append(pedido)
                rotas_dict[chave_rota]['total_pedidos'] += 1
                rotas_dict[chave_rota]['valor_total'] += pedido.total_amount or 0

        rotas_para_planilha = []
        for chave, rota in rotas_dict.items():
            # Lista de números de pedidos
            numeros_pedidos = [p.numeroPedido for p in rota['pedidos']]
            numeros_str = ", ".join(numeros_pedidos)
            
            # Lista de endereços únicos
            enderecos = []
            for pedido in rota['pedidos']:
                if pedido.enderecoEntrega:
                    end = pedido.enderecoEntrega
                    endereco = f"{end.rua}, {end.cidade}/{end.estado} - CEP: {end.cep}"
                    if endereco not in enderecos:
                        enderecos.append(endereco)
            
            enderecos_str = " | ".join(enderecos)
            
            rotas_para_planilha.append({
                'ID da Rota': chave,
                'Cidade': rota['cidade'],
                'Estado': rota['estado'],
                'Total de Pedidos': rota['total_pedidos'],
                'Valor Total (R$)': rota['valor_total'],
                'Números dos Pedidos': numeros_str,
                'Endereços de Entrega': enderecos_str,
                'Status': 'Planejada',
                'Data de Criação': datetime.now().strftime('%d/%m/%Y %H:%M')
            })

        df = pd.DataFrame(rotas_para_planilha)
        
        output = io.BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Rotas')
        
        output.seek(0) 

        headers = {
            'Content-Disposition': 'attachment; filename="relatorio_rotas.xlsx"'
        }
        
        return StreamingResponse(
            output, 
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", 
            headers=headers
        )

    except Exception as e:
        print(f"ERRO AO EXPORTAR ROTAS: {e}")
        raise HTTPException(status_code=500, detail="Ocorreu um erro interno ao gerar a planilha de rotas.")


# http://localhost:8000/api/export/pedidos ROTA
# http://localhost:8000/api/export/produtos ROTA
# http://localhost:8000/api/export/rotas ROTA