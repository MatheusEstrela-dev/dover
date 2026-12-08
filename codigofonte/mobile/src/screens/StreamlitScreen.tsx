/**
 * Dover Mobile - Tela do Streamlit Dashboard
 * Exibe informações e dados do Streamlit de forma nativa
 */

import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Linking,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from 'react-native';
// import { BarChart, LineChart, PieChart } from 'react-native-chart-kit';
import NativeBarChart from '../components/NativeBarChart';
import NativeLineChart from '../components/NativeLineChart';
import NativePieChart from '../components/NativePieChart';
import ScreenHeader from '../components/ScreenHeader';
import { useTheme } from '../context/ThemeContext';
import * as api from '../services/api';

interface StreamlitData {
  pedidos: any[];
  produtos: any[];
  lojas: any[];
  estoque: any[];
}

const { width: screenWidth } = Dimensions.get('window');

export default function StreamlitScreen() {
  const { isLight } = useTheme();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<StreamlitData>({
    pedidos: [],
    produtos: [],
    lojas: [],
    estoque: []
  });

  const gradientColors = isLight 
    ? ['#5A84AD', '#DADADA'] as const
    : ['#0F172A', '#19334C'] as const;

  // URL do Streamlit
  const streamlitUrl = 'http://localhost:8501';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [pedidos, produtos, lojas, estoque] = await Promise.all([
        api.getPedidos(),
        api.getProdutos(),
        api.getLojas(),
        api.getEstoque()
      ]);

      setData({
        pedidos: pedidos || [],
        produtos: produtos || [],
        lojas: lojas || [],
        estoque: estoque || []
      });
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  // Processar dados para gráficos
  const getCategoryData = () => {
    const categoryCount: { [key: string]: number } = {};
    data.produtos.forEach(produto => {
      const category = produto.category || 'Outros';
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });
    return categoryCount;
  };

  const getStockData = () => {
    const stockStatus: { [key: string]: number } = {
      'Em estoque': 0,
      'Baixo estoque': 0,
      'Sem estoque': 0
    };
    
    data.produtos.forEach(produto => {
      if (produto.stock === 0) {
        stockStatus['Sem estoque']++;
      } else if (produto.stock < 10) {
        stockStatus['Baixo estoque']++;
      } else {
        stockStatus['Em estoque']++;
      }
    });
    
    return stockStatus;
  };

  const getOrdersByMonth = () => {
    const monthData: { [key: string]: number } = {};
    data.pedidos.forEach(pedido => {
      const date = new Date(pedido.created_at);
      const month = date.toLocaleDateString('pt-BR', { month: 'short' });
      monthData[month] = (monthData[month] || 0) + 1;
    });
    return monthData;
  };

  const getStoreData = () => {
    const storeData: { [key: string]: number } = {};
    data.lojas.forEach(loja => {
      const city = loja.cidade || 'Outros';
      storeData[city] = (storeData[city] || 0) + 1;
    });
    return storeData;
  };

  const handleOpenStreamlit = async () => {
    try {
      const supported = await Linking.canOpenURL(streamlitUrl);
      if (supported) {
        await Linking.openURL(streamlitUrl);
      } else {
        Alert.alert(
          'Erro',
          'Não foi possível abrir o dashboard Streamlit.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Erro',
        'Erro ao abrir o dashboard Streamlit.',
        [{ text: 'OK' }]
      );
    }
  };


  if (loading) {
    return (
      <LinearGradient
        colors={gradientColors}
        style={styles.container}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <StatusBar 
          barStyle={isLight ? "dark-content" : "light-content"} 
          backgroundColor={isLight ? "#5A84AD" : "#0F172A"} 
        />
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator 
            size="large" 
            color={isLight ? "#5A84AD" : "#fff"} 
          />
          <Text style={[styles.loadingText, isLight && styles.loadingTextLight]}>
            Carregando dados do dashboard...
          </Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={gradientColors}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <StatusBar
        barStyle={isLight ? "dark-content" : "light-content"}
        backgroundColor={isLight ? "#5A84AD" : "#0F172A"}
      />

      {/* Header Fixo */}
      <View style={[styles.fixedHeader, isLight && styles.fixedHeaderLight]}>
        <ScreenHeader
          icon="📊"
          title="Dashboard Streamlit"
          subtitle={`${data.pedidos.length} pedidos • ${data.produtos.length} produtos • ${data.lojas.length} lojas`}
        />
      </View>

      {/* Conteúdo Rolável */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >

        {/* Resumo dos Dados */}
        <View style={[styles.summaryCard, isLight && styles.summaryCardLight]}>
          <Text style={[styles.summaryTitle, isLight && styles.summaryTitleLight]}>
            📈 Resumo dos Dados
          </Text>
          
          <View style={styles.summaryGrid}>
            <View style={[styles.summaryItem, isLight && styles.summaryItemLight]}>
              <Text style={[styles.summaryIcon, isLight && styles.summaryIconLight]}>
                📦
              </Text>
              <Text style={[styles.summaryValue, isLight && styles.summaryValueLight]}>
                {data.pedidos.length}
              </Text>
              <Text style={[styles.summaryLabel, isLight && styles.summaryLabelLight]}>
                Pedidos
              </Text>
            </View>
            
            <View style={[styles.summaryItem, isLight && styles.summaryItemLight]}>
              <Text style={[styles.summaryIcon, isLight && styles.summaryIconLight]}>
                🛍️
              </Text>
              <Text style={[styles.summaryValue, isLight && styles.summaryValueLight]}>
                {data.produtos.length}
              </Text>
              <Text style={[styles.summaryLabel, isLight && styles.summaryLabelLight]}>
                Produtos
              </Text>
            </View>
            
            <View style={[styles.summaryItem, isLight && styles.summaryItemLight]}>
              <Text style={[styles.summaryIcon, isLight && styles.summaryIconLight]}>
                🏪
              </Text>
              <Text style={[styles.summaryValue, isLight && styles.summaryValueLight]}>
                {data.lojas.length}
              </Text>
              <Text style={[styles.summaryLabel, isLight && styles.summaryLabelLight]}>
                Lojas
              </Text>
            </View>
            
            <View style={[styles.summaryItem, isLight && styles.summaryItemLight]}>
              <Text style={[styles.summaryIcon, isLight && styles.summaryIconLight]}>
                📊
              </Text>
              <Text style={[styles.summaryValue, isLight && styles.summaryValueLight]}>
                {data.estoque.length}
              </Text>
              <Text style={[styles.summaryLabel, isLight && styles.summaryLabelLight]}>
                Estoque
              </Text>
            </View>
          </View>
        </View>

        {/* Gráfico de Pizza - Produtos por Categoria */}
        {data.produtos.length > 0 && (
          <NativePieChart
            data={Object.entries(getCategoryData()).map(([name, value], index) => ({
              name,
              value,
              color: ['#FF6B35', '#4A90E2', '#32CD32', '#9B59B6', '#FF9500', '#E91E63'][index % 6],
            }))}
            title="📊 Produtos por Categoria"
            isLight={isLight}
          />
        )}

        {/* Gráfico de Barras - Status do Estoque */}
        {data.produtos.length > 0 && (
          <NativeBarChart
            data={Object.entries(getStockData()).map(([label, value], index) => ({
              label,
              value,
              color: ['#32CD32', '#FF9500', '#FF3B30'][index % 3],
            }))}
            title="📦 Status do Estoque"
            isLight={isLight}
          />
        )}

        {/* Gráfico de Linha - Pedidos por Mês */}
        {data.pedidos.length > 0 && (
          <NativeLineChart
            data={Object.entries(getOrdersByMonth()).map(([label, value]) => ({
              label,
              value,
            }))}
            title="📈 Pedidos por Mês"
            isLight={isLight}
          />
        )}

        {/* Gráfico de Barras - Lojas por Cidade */}
        {data.lojas.length > 0 && (
          <NativeBarChart
            data={Object.entries(getStoreData()).map(([label, value], index) => ({
              label,
              value,
              color: ['#4A90E2', '#9B59B6', '#FF6B35', '#32CD32', '#FF9500'][index % 5],
            }))}
            title="🏪 Lojas por Cidade"
            isLight={isLight}
          />
        )}

        {/* Lista de Pedidos Recentes */}
        {data.pedidos.length > 0 && (
          <View style={[styles.dataCard, isLight && styles.dataCardLight]}>
            <Text style={[styles.dataTitle, isLight && styles.dataTitleLight]}>
              📦 Pedidos Recentes
            </Text>
            {data.pedidos.slice(0, 3).map((pedido, index) => (
              <View key={index} style={[styles.dataItem, isLight && styles.dataItemLight]}>
                <Text style={[styles.dataItemText, isLight && styles.dataItemTextLight]}>
                  Pedido #{pedido.id || index + 1} - Status: {pedido.status || 'Pendente'}
                </Text>
                <Text style={[styles.dataItemSubtext, isLight && styles.dataItemSubtextLight]}>
                  Total: R$ {pedido.total || '0,00'}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Lista de Produtos */}
        {data.produtos.length > 0 && (
          <View style={[styles.dataCard, isLight && styles.dataCardLight]}>
            <Text style={[styles.dataTitle, isLight && styles.dataTitleLight]}>
              🛍️ Produtos Disponíveis
            </Text>
            {data.produtos.slice(0, 3).map((produto, index) => (
              <View key={index} style={[styles.dataItem, isLight && styles.dataItemLight]}>
                <Text style={[styles.dataItemText, isLight && styles.dataItemTextLight]}>
                  {produto.nome || produto.name || `Produto ${index + 1}`}
                </Text>
                <Text style={[styles.dataItemSubtext, isLight && styles.dataItemSubtextLight]}>
                  Preço: R$ {produto.preco || produto.price || '0,00'}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
  },
  loadingTextLight: {
    color: '#333',
  },

  fixedHeader: {
    paddingTop: 50,
    zIndex: 10,
  },
  fixedHeaderLight: {
    backgroundColor: 'transparent',
  },
  // Content
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 100, // Espaço para barra de navegação inferior
  },

  // Summary Card
  summaryCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  summaryCardLight: {
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  summaryTitleLight: {
    color: '#333',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryItem: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryItemLight: {
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  summaryIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  summaryIconLight: {
    // Mesmo ícone para ambos os temas
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  summaryValueLight: {
    color: '#333',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#ccc',
    textAlign: 'center',
  },
  summaryLabelLight: {
    color: '#666',
  },

  // Data Card
  dataCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  dataCardLight: {
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  dataTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  dataTitleLight: {
    color: '#333',
  },
  dataItem: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  dataItemLight: {
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  dataItemText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
    marginBottom: 4,
  },
  dataItemTextLight: {
    color: '#333',
  },
  dataItemSubtext: {
    fontSize: 12,
    color: '#ccc',
  },
  dataItemSubtextLight: {
    color: '#666',
  },
  // Estilos para gráficos
  chartCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  chartCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  chartTitleLight: {
    color: '#5A84AD',
  },
});
