/**
 * Dover Mobile - Tela de Busca Global com Indexação Inteligente
 */

import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SvgXml } from 'react-native-svg';
import Voice from '@react-native-voice/voice';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import * as api from '../services/api';
import { saveSearchHistory, getFrequentSearches } from '../utils/searchStorage';
import { 
  searchIndexedItems, 
  getSmartSuggestions,
  getAllIndexedItems,
  screensIndex,
  componentsIndex,
  featuresIndex,
  type IndexedItem
} from '../utils/searchIndex';

interface SearchResult {
  id: string;
  type: 'user' | 'product' | 'order' | 'store' | 'screen' | 'component' | 'feature' | 'data';
  title: string;
  subtitle: string;
  icon: string;
  data: any;
  category?: string;
  filePath?: string;
  relevance?: number;
}

interface CategoryButton {
  id: string;
  label: string;
  searchTerm: string;
}

interface Category {
  id: string;
  title: string;
  icon: string;
  buttons: CategoryButton[];
}

export default function SearchScreen() {
  const { isLight } = useTheme();
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [frequentSearches, setFrequentSearches] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState(false);

  const gradientColors = isLight 
    ? ['#5A84AD', '#DADADA']
    : ['#0F172A', '#19334C'];

  // Carregar pesquisas frequentes ao montar
  useEffect(() => {
    loadFrequentSearches();
    initializeVoice();
    
    return () => {
      // Cleanup ao desmontar
      try {
        Voice.destroy().then(() => Voice.removeAllListeners()).catch(() => {});
      } catch (e) {
        // Ignorar erros no cleanup
      }
    };
  }, []);

  const initializeVoice = () => {
    try {
      Voice.onSpeechStart = () => {
        setIsRecording(true);
      };

      Voice.onSpeechEnd = () => {
        setIsRecording(false);
      };

      Voice.onSpeechResults = (e: any) => {
        if (e.value && e.value.length > 0) {
          const recognizedText = e.value[0];
          setSearchQuery(recognizedText);
          performSearch(recognizedText);
        }
        setIsRecording(false);
      };

      Voice.onSpeechError = (e: any) => {
        console.error('Erro no reconhecimento de voz:', e);
        setIsRecording(false);
        if (e.error?.code !== '7') { // Ignorar erro de cancelamento
          Alert.alert('Erro', 'Não foi possível reconhecer sua voz. Tente novamente.');
        }
      };

      Voice.onSpeechPartialResults = (e: any) => {
        if (e.value && e.value.length > 0) {
          setSearchQuery(e.value[0]);
        }
      };
    } catch (error) {
      console.log('Voice não disponível no Expo Go');
    }
  };

  const handleMicrophonePress = async () => {
    if (isRecording) {
      try {
        await Voice.stop();
        setIsRecording(false);
      } catch (error) {
        setIsRecording(false);
      }
      return;
    }

    try {
      const isAvailable = await Voice.isAvailable();
      if (!isAvailable) {
        Alert.alert(
          'Reconhecimento de Voz',
          'Esta funcionalidade requer um build nativo do aplicativo. Não está disponível no Expo Go.'
        );
        return;
      }

      await Voice.start('pt-BR');
    } catch (error: any) {
      console.error('Erro ao iniciar reconhecimento:', error);
      setIsRecording(false);
      
      // Se for erro de não disponível, mostrar mensagem amigável
      if (error.message?.includes('null') || error.message?.includes('not available')) {
        Alert.alert(
          'Reconhecimento de Voz',
          'Esta funcionalidade requer um build nativo do aplicativo (APK/AAB).\n\nExecute: npm run rebuild\n\nApós o build, o reconhecimento de voz funcionará automaticamente.'
        );
      } else {
        Alert.alert('Erro', 'Não foi possível iniciar o reconhecimento de voz.');
      }
    }
  };

  const loadFrequentSearches = async () => {
    const frequent = await getFrequentSearches(10);
    setFrequentSearches(frequent);
  };

  // Categorias de busca conforme o design
  const searchCategories: Category[] = [
    {
      id: 'screens',
      title: 'Telas',
      icon: '📱',
      buttons: [
        { id: 'dashboard', label: 'dashboard', searchTerm: 'dashboard' },
        { id: 'produtos', label: 'produtos', searchTerm: 'produtos' },
        { id: 'usuarios', label: 'usuários', searchTerm: 'usuários' },
        { id: 'pedidos', label: 'pedidos', searchTerm: 'pedidos' },
        { id: 'formularios', label: 'formulários', searchTerm: 'formulários' },
      ]
    },
    {
      id: 'components',
      title: 'Componentes',
      icon: '⭐',
      buttons: [
        { id: 'graficos', label: 'gráficos', searchTerm: 'gráficos' },
        { id: 'navegacao', label: 'navegação', searchTerm: 'navegação' },
        { id: 'tabelas', label: 'tabelas', searchTerm: 'tabelas' },
        { id: 'modais', label: 'modais', searchTerm: 'modais' },
      ]
    },
    {
      id: 'features',
      title: 'Funcionalidades',
      icon: '⚡',
      buttons: [
        { id: 'autenticacao', label: 'autenticação', searchTerm: 'autenticação' },
        { id: 'temas', label: 'temas', searchTerm: 'temas' },
        { id: 'crud', label: 'CRUD', searchTerm: 'crud' },
        { id: 'relatorios', label: 'relatórios', searchTerm: 'relatórios' },
      ]
    },
    {
      id: 'data',
      title: 'Dados',
      icon: '💾',
      buttons: [
        { id: 'clientes', label: 'clientes', searchTerm: 'clientes' },
        { id: 'estoque', label: 'estoque', searchTerm: 'estoque' },
        { id: 'vendas', label: 'vendas', searchTerm: 'vendas' },
        { id: 'lojas', label: 'lojas', searchTerm: 'lojas' },
      ]
    }
  ];

  // Usar sistema de indexação inteligente centralizado
  const getSuggestions = (query: string) => {
    return getSmartSuggestions(query, 8);
  };

  const handleInputChange = (text: string) => {
    setSearchQuery(text);
    
    if (text.trim().length > 0) {
      const newSuggestions = getSuggestions(text);
      setSuggestions(newSuggestions);
      setShowSuggestions(newSuggestions.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleCategoryButtonPress = async (button: CategoryButton) => {
    setSearchQuery(button.searchTerm);
    await saveSearchHistory(button.searchTerm);
    await performSearch(button.searchTerm);
    await loadFrequentSearches();
  };

  const handleFrequentSearchPress = async (query: string) => {
    setSearchQuery(query);
    await performSearch(query);
  };

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }

    await saveSearchHistory(query);

    setLoading(true);
    setHasSearched(true);
    setShowSuggestions(false);

    try {
      const results: SearchResult[] = [];

      // Buscar usando sistema de indexação inteligente centralizado
      const indexedResults = searchIndexedItems(query, 50);
      
      indexedResults.forEach((item: IndexedItem & { score: number }) => {
        const iconMap: { [key: string]: string } = {
          'screen': '📱',
          'component': '🧩',
          'feature': '⚡',
          'data': '💾'
        };

        results.push({
          id: item.id,
          type: item.type,
          title: item.name,
          subtitle: `${item.description} • ${item.category}`,
          icon: iconMap[item.type] || '📄',
          data: item,
          category: item.category,
          filePath: item.filePath,
          relevance: item.score
        });
      });

      // Buscar dados do banco
      try {
        const users = await api.getUsuarios();
        const userResults = users
          .filter(user => 
            user.name.toLowerCase().includes(query.toLowerCase()) ||
            user.email.toLowerCase().includes(query.toLowerCase())
          )
          .map(user => ({
            id: user.id,
            type: 'user' as const,
            title: user.name,
            subtitle: `${user.email} • ${user.role}`,
            icon: '👤',
            data: user,
            relevance: 20
          }));
        results.push(...userResults);
      } catch (error) {
        console.log('Erro ao buscar usuários:', error);
      }

      try {
        const products = await api.getProdutos();
        const productResults = products
          .filter(product => 
            product.name.toLowerCase().includes(query.toLowerCase()) ||
            product.category.toLowerCase().includes(query.toLowerCase())
          )
          .map(product => ({
            id: product.id,
            type: 'product' as const,
            title: product.name,
            subtitle: `${product.category} • R$ ${product.price}`,
            icon: '📦',
            data: product,
            relevance: 20
          }));
        results.push(...productResults);
      } catch (error) {
        console.log('Erro ao buscar produtos:', error);
      }

      try {
        const orders = await api.getPedidos();
        const orderResults = orders
          .filter(order => 
            order.id.toLowerCase().includes(query.toLowerCase()) ||
            order.status.toLowerCase().includes(query.toLowerCase())
          )
          .map(order => ({
            id: order.id,
            type: 'order' as const,
            title: `Pedido #${order.id.slice(-6)}`,
            subtitle: `${order.status} • R$ ${order.total_amount}`,
            icon: '📋',
            data: order,
            relevance: 20
          }));
        results.push(...orderResults);
      } catch (error) {
        console.log('Erro ao buscar pedidos:', error);
      }

      try {
        const stores = await api.getLojas();
        const storeResults = stores
          .filter(store => 
            store.name.toLowerCase().includes(query.toLowerCase()) ||
            store.cidade.toLowerCase().includes(query.toLowerCase())
          )
          .map(store => ({
            id: store.id,
            type: 'store' as const,
            title: store.name,
            subtitle: `${store.cidade} - ${store.estado}`,
            icon: '🏪',
            data: store,
            relevance: 20
          }));
        results.push(...storeResults);
      } catch (error) {
        console.log('Erro ao buscar lojas:', error);
      }

      // Ordenar todos os resultados por relevância
      results.sort((a, b) => (b.relevance || 0) - (a.relevance || 0));

      setSearchResults(results);
      await loadFrequentSearches();
    } catch (error) {
      console.error('Erro na busca:', error);
      Alert.alert(t('common.error'), t('search.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setShowSuggestions(false);
    performSearch(searchQuery);
  };

  const handleResultPress = (result: SearchResult) => {
    // Mapeamento de IDs para navegação
    const navigationMap: { [key: string]: () => void } = {
      // Telas
      'dashboard': () => {
        if ((global as any).navigateToHome) {
          (global as any).navigateToHome();
        } else {
          // Fallback: usar função global do TabNavigator
          console.log('🚀 Navegando para Dashboard');
        }
      },
      'auth': () => {
        // Autenticação não precisa navegar, já está logado
        Alert.alert('Informação', 'Você já está autenticado.');
      },
      'login': () => {
        Alert.alert('Informação', 'Você já está autenticado.');
      },
      'users': () => {
        if ((global as any).navigateToUsers) {
          (global as any).navigateToUsers();
        }
      },
      'products': () => {
        if ((global as any).navigateToProducts) {
          (global as any).navigateToProducts();
        }
      },
      'orders': () => {
        if ((global as any).navigateToOrders) {
          (global as any).navigateToOrders();
        }
      },
      'stores': () => {
        if ((global as any).navigateToStore) {
          (global as any).navigateToStore();
        }
      },
      'stock': () => {
        if ((global as any).navigateToStock) {
          (global as any).navigateToStock();
        }
      },
      'streamlit': () => {
        if ((global as any).navigateToStreamlit) {
          (global as any).navigateToStreamlit();
        }
      },
      'profile': () => {
        if ((global as any).navigateToProfile) {
          (global as any).navigateToProfile();
        }
      },
      'preferences': () => {
        if ((global as any).navigateToPreferences) {
          (global as any).navigateToPreferences();
        }
      },
      'subscription': () => {
        if ((global as any).navigateToSubscription) {
          (global as any).navigateToSubscription();
        }
      },
      'terms': () => {
        if ((global as any).navigateToTerms) {
          (global as any).navigateToTerms();
        }
      },
      'manual': () => {
        if ((global as any).navigateToManual) {
          (global as any).navigateToManual();
        }
      },
      'about': () => {
        if ((global as any).navigateToAbout) {
          (global as any).navigateToAbout();
        }
      },
      'account-details': () => {
        if ((global as any).navigateToAccountDetails) {
          (global as any).navigateToAccountDetails();
        }
      },
      'privacy': () => {
        if ((global as any).navigateToPrivacy) {
          (global as any).navigateToPrivacy();
        }
      },
    };

    // Tentar navegar usando o ID do resultado ou do data
    const itemId = result.id || result.data?.id;
    
    if (result.type === 'screen' && itemId) {
      const navigate = navigationMap[itemId];
      if (navigate) {
        console.log(`🚀 Navegando para tela: ${itemId}`);
        navigate();
        return;
      }
    }

    // Para componentes e funcionalidades, mostrar informações
    // Mas também tentar navegar se houver relação com telas
    if (result.type === 'feature' && itemId) {
      // Mapear funcionalidades para telas relacionadas
      const featureToScreenMap: { [key: string]: string } = {
        'authentication': 'users',
        'crud': 'products',
        'charts': 'streamlit',
        'reports': 'streamlit',
        'stock-control': 'stock',
        'maps': 'stores',
        'navigation': 'dashboard', // Navegação leva para dashboard
        'logout': 'profile', // Logout está no perfil
        'edit-profile': 'account-details', // Editar perfil leva para detalhes da conta
        'export-data': 'preferences', // Exportar dados está em preferências
        'biometrics': 'preferences', // Biometria está em preferências
        'theming': 'preferences', // Temas estão em preferências
      };

      const relatedScreenId = featureToScreenMap[itemId];
      if (relatedScreenId && navigationMap[relatedScreenId]) {
        console.log(`🚀 Navegando para tela relacionada: ${relatedScreenId} (feature: ${itemId})`);
        navigationMap[relatedScreenId]();
        return;
      }
    }

    if (result.type === 'component' && itemId) {
      // Componentes de gráficos levam para relatórios
      if (itemId.includes('chart')) {
        console.log(`🚀 Navegando para Streamlit (componente gráfico: ${itemId})`);
        if ((global as any).navigateToStreamlit) {
          (global as any).navigateToStreamlit();
          return;
        }
      }
      // Mini Mapa leva para Lojas
      if (itemId === 'mini-map') {
        console.log(`🚀 Navegando para Store (componente mapa)`);
        if ((global as any).navigateToStore) {
          (global as any).navigateToStore();
          return;
        }
      }
    }

    // Se não conseguir navegar, mostrar informações
    let message = `Tipo: ${result.type}\n${result.subtitle}`;
    
    if (result.filePath) {
      message += `\n\n📁 Arquivo: ${result.filePath}`;
    }
    
    if (result.category) {
      message += `\n📂 Categoria: ${result.category}`;
    }
    
    Alert.alert(
      result.title,
      message,
      [{ text: t('common.ok') }]
    );
  };

  const renderSearchResult = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      style={[styles.resultCard, isLight && styles.resultCardLight]}
      onPress={() => handleResultPress(item)}
    >
      <View style={styles.resultHeader}>
        <Text style={styles.resultIcon}>{item.icon}</Text>
        <View style={styles.resultInfo}>
          <Text style={[styles.resultTitle, isLight && styles.resultTitleLight]}>
            {item.title}
          </Text>
          <Text style={[styles.resultSubtitle, isLight && styles.resultSubtitleLight]}>
            {item.subtitle}
          </Text>
        </View>
      </View>
      <View style={[styles.resultType, isLight && styles.resultTypeLight]}>
        <Text style={[styles.resultTypeText, isLight && styles.resultTypeTextLight]}>
          {item.type.toUpperCase()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => {
    if (loading) {
      return (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={isLight ? '#5A84AD' : '#fff'} />
          <Text style={[styles.emptyText, isLight && styles.emptyTextLight]}>
            {t('search.loading')}
          </Text>
        </View>
      );
    }

    if (hasSearched && searchResults.length === 0) {
      return (
        <ScrollView 
          style={styles.emptyStateScroll}
          contentContainerStyle={styles.emptyStateContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={[styles.emptyTitle, isLight && styles.emptyTitleLight]}>
            {t('search.noResults')}
          </Text>
          <Text style={[styles.emptySubtitle, isLight && styles.emptySubtitleLight]}>
            Tente uma busca diferente
          </Text>
          
          {/* Pesquisas Frequentes */}
          {frequentSearches.length > 0 && (
            <View style={styles.frequentSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionIcon}>📈</Text>
                <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
                  PESQUISAS FREQUENTES:
                </Text>
              </View>
              <View style={styles.frequentButtons}>
                {frequentSearches.map((search, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.frequentButton, isLight && styles.frequentButtonLight]}
                    onPress={() => handleFrequentSearchPress(search)}
                  >
                    <Text style={[styles.frequentButtonText, isLight && styles.frequentButtonTextLight]}>
                      {search}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      );
    }

    return (
      <ScrollView 
        style={styles.emptyStateScroll}
        contentContainerStyle={styles.emptyStateContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Seção "O que você pode buscar?" */}
        <View style={styles.whatCanSearchSection}>
          <View style={styles.whatCanSearchHeader}>
            <Text style={styles.lightbulbIcon}>💡</Text>
            <Text style={[styles.whatCanSearchTitle, isLight && styles.whatCanSearchTitleLight]}>
              O que você pode buscar?
            </Text>
          </View>
        </View>

        {/* Categorias de Busca */}
        {searchCategories.map((category) => (
          <View key={category.id} style={[styles.categoryCard, isLight && styles.categoryCardLight]}>
            <View style={styles.categoryHeader}>
              <Text style={styles.categoryIcon}>{category.icon}</Text>
              <Text style={[styles.categoryTitle, isLight && styles.categoryTitleLight]}>
                {category.title}
              </Text>
            </View>
            <View style={styles.categoryButtons}>
              {category.buttons.map((button) => (
                <TouchableOpacity
                  key={button.id}
                  style={[styles.categoryButton, isLight && styles.categoryButtonLight]}
                  onPress={() => handleCategoryButtonPress(button)}
                >
                  <Text style={[styles.categoryButtonText, isLight && styles.categoryButtonTextLight]}>
                    {button.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Pesquisas Frequentes */}
        {frequentSearches.length > 0 && (
          <View style={styles.frequentSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>📈</Text>
              <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
                PESQUISAS FREQUENTES:
              </Text>
            </View>
            <View style={styles.frequentButtons}>
              {frequentSearches.map((search, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.frequentButton, isLight && styles.frequentButtonLight]}
                  onPress={() => handleFrequentSearchPress(search)}
                >
                  <Text style={[styles.frequentButtonText, isLight && styles.frequentButtonTextLight]}>
                    {search}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    );
  };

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
      
      {/* Campo de Busca */}
      <View style={styles.searchContainer}>
        {/* Assistente de Busca Inteligente */}
        <View style={[styles.assistantCard, isLight && styles.assistantCardLight]}>
          <View style={styles.assistantHeader}>
            <SvgXml 
              xml={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 552.01 549.06"><g id="Camada_2" data-name="Camada 2"><g id="Layer_2" data-name="Layer 2"><path d="M529.87,294.46a22.14,22.14,0,1,0,0-44.28H472.75v-62h57.12a22.14,22.14,0,0,0,0-44.28H472.75V104.35a36.27,36.27,0,0,0-36.27-36.27H405.15V22.14a22.14,22.14,0,1,0-44.27,0V68.08h-62V22.14a22.14,22.14,0,1,0-44.27,0V68.08H191.14V22.14a22.14,22.14,0,1,0-44.28,0V68.08H113.47a36.27,36.27,0,0,0-36.28,36.27v39.56h-55a22.14,22.14,0,1,0,0,44.28H77.19v62h-55a22.14,22.14,0,1,0,0,44.28H77.19v63.46h-55a22.14,22.14,0,1,0,0,44.28H77.19v34a36.28,36.28,0,0,0,36.28,36.28h33.39v54.42a22.14,22.14,0,1,0,44.28,0V472.5h63.47v54.42a22.14,22.14,0,1,0,44.27,0V472.5h62v54.42a22.14,22.14,0,1,0,44.27,0V472.5h31.33a36.28,36.28,0,0,0,36.27-36.28v-34h57.12a22.14,22.14,0,1,0,0-44.28H472.75V294.46ZM427.28,389.73A36.27,36.27,0,0,1,391,426H158.94a36.28,36.28,0,0,1-36.28-36.27V150.85a36.28,36.28,0,0,1,36.28-36.28H391a36.28,36.28,0,0,1,36.28,36.28Z"/><rect x="186.3" y="180.68" width="179.41" height="187.69"/></g></g></svg>`}
              width={32}
              height={32}
            />
            <Text style={[styles.assistantTitle, isLight && styles.assistantTitleLight]}>
              Assistente de Busca Inteligente
            </Text>
          </View>
          <Text style={[styles.assistantText, isLight && styles.assistantTextLight]}>
            Diga-me o que você precisa. Posso encontrar <Text style={styles.assistantBold}>Telas</Text>, <Text style={styles.assistantBold}>Dados</Text> ou <Text style={styles.assistantBold}>Funcionalidades</Text> rapidamente.
          </Text>
        </View>

        <View style={[styles.searchInputContainer, isLight && styles.searchInputContainerLight]}>
          <TextInput
            style={[styles.searchInput, isLight && styles.searchInputLight]}
            placeholder="Digite sua busca (Ex: 'produtos', 'tema', 'gráficos')..."
            placeholderTextColor={isLight ? '#999' : '#666'}
            value={searchQuery}
            onChangeText={handleInputChange}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            onFocus={() => {
              if (searchQuery.trim().length > 0) {
                const newSuggestions = getSuggestions(searchQuery);
                setSuggestions(newSuggestions);
                setShowSuggestions(newSuggestions.length > 0);
              }
            }}
            onBlur={() => {
              setTimeout(() => setShowSuggestions(false), 200);
            }}
          />
          <TouchableOpacity
            style={[styles.searchButton, isLight && styles.searchButtonLight]}
            onPress={handleSearch}
          >
            <Text style={styles.searchButtonText}>🔍</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.microphoneButton, 
              isLight && styles.microphoneButtonLight,
              isRecording && styles.microphoneButtonActive
            ]}
            onPress={handleMicrophonePress}
          >
            <Ionicons
              name={isRecording ? 'stop-circle' : 'mic'}
              size={20}
              color={isRecording ? '#fff' : (isLight ? '#5A84AD' : '#fff')}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Sugestões em tempo real */}
      {showSuggestions && suggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          <View style={[styles.suggestionsList, isLight && styles.suggestionsListLight]}>
            {suggestions.map((suggestion, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.suggestionItem, isLight && styles.suggestionItemLight]}
                onPress={() => {
                  setSearchQuery(suggestion);
                  performSearch(suggestion);
                }}
              >
                <Text style={styles.suggestionIcon}>💡</Text>
                <Text style={[styles.suggestionText, isLight && styles.suggestionTextLight]}>
                  {suggestion}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Resultados ou Estado Vazio */}
      <View style={styles.resultsContainer}>
        {searchResults.length > 0 ? (
          <FlatList
            data={searchResults}
            renderItem={renderSearchResult}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.resultsList}
          />
        ) : (
          renderEmptyState()
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    padding: 20,
    paddingTop: 50,
  },
  searchInputContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 4,
    alignItems: 'center',
  },
  searchInputContainerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#fff',
    paddingVertical: 12,
  },
  searchInputLight: {
    color: '#5A84AD',
  },
  searchButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.1)',
    borderRadius: 8,
  },
  searchButtonText: {
    fontSize: 20,
  },
  microphoneButton: {
    marginLeft: 8,
    padding: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  microphoneButtonLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.1)',
  },
  microphoneButtonActive: {
    backgroundColor: 'rgba(255, 0, 0, 0.3)',
  },
  microphoneButtonText: {
    fontSize: 20,
  },
  microphoneButtonTextActive: {
    fontSize: 18,
  },
  suggestionsContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  suggestionsList: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    maxHeight: 200,
  },
  suggestionsListLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  suggestionItemLight: {
    borderBottomColor: 'rgba(90, 132, 173, 0.1)',
  },
  suggestionIcon: {
    fontSize: 16,
    marginRight: 12,
  },
  suggestionText: {
    fontSize: 14,
    color: '#fff',
    flex: 1,
  },
  suggestionTextLight: {
    color: '#5A84AD',
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  resultsList: {
    paddingBottom: 100,
  },
  resultCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  resultCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  resultInfo: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  resultTitleLight: {
    color: '#5A84AD',
  },
  resultSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  resultSubtitleLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  resultType: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  resultTypeLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.2)',
  },
  resultTypeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  resultTypeTextLight: {
    color: '#5A84AD',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateScroll: {
    flex: 1,
  },
  emptyStateContent: {
    padding: 20,
    paddingBottom: 100,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyTitleLight: {
    color: '#5A84AD',
  },
  emptySubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptySubtitleLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  emptyText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 16,
  },
  emptyTextLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  whatCanSearchSection: {
    marginBottom: 20,
  },
  whatCanSearchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  lightbulbIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  whatCanSearchTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  whatCanSearchTitleLight: {
    color: '#5A84AD',
  },
  categoryCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  categoryCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  categoryTitleLight: {
    color: '#5A84AD',
  },
  categoryButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryButton: {
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(5, 150, 105, 0.4)',
  },
  categoryButtonLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: 'rgba(5, 150, 105, 0.35)',
  },
  categoryButtonText: {
    fontSize: 12,
    color: '#6EE7B7',
    fontWeight: '500',
  },
  categoryButtonTextLight: {
    color: '#059669',
  },
  frequentSection: {
    marginTop: 8,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  sectionTitleLight: {
    color: '#5A84AD',
  },
  frequentButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  frequentButton: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(5, 150, 105, 0.35)',
  },
  frequentButtonLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(5, 150, 105, 0.3)',
  },
  frequentButtonText: {
    fontSize: 12,
    color: '#6EE7B7',
    fontWeight: '500',
  },
  frequentButtonTextLight: {
    color: '#059669',
  },
  // Estilos para Assistente de Busca Inteligente
  assistantCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  assistantCardLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.1)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  assistantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  assistantIcon: {
    width: 32,
    height: 32,
    backgroundColor: 'transparent',
  },
  assistantTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
  },
  assistantTitleLight: {
    color: '#333',
  },
  assistantText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
  },
  assistantTextLight: {
    color: 'rgba(90, 132, 173, 0.9)',
  },
  assistantBold: {
    fontWeight: 'bold',
  },
});
