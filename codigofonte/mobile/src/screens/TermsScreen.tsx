import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

export default function TermsScreen() {
  const { isLight } = useTheme();
  const [openSection, setOpenSection] = useState<string | null>('introducao');

  const gradientColors = isLight
    ? ['#5A84AD', '#DADADA']
    : ['#0F172A', '#19334C'];

  const toggleSection = (sectionId: string) => {
    setOpenSection(openSection === sectionId ? null : sectionId);
  };

  const renderSection = (
    sectionId: string,
    icon: string,
    title: string,
    content: string[]
  ) => (
    <View style={[styles.sectionCard, isLight && styles.sectionCardLight]}>
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => toggleSection(sectionId)}
      >
        <Ionicons
          name={icon as any}
          size={24}
          color={isLight ? '#5A84AD' : '#4A90E2'}
        />
        <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
          {title}
        </Text>
        <Text style={[styles.accordionIcon, isLight && styles.accordionIconLight]}>
          {openSection === sectionId ? '−' : '+'}
        </Text>
      </TouchableOpacity>
      {openSection === sectionId && (
        <View style={[styles.sectionContent, isLight && styles.sectionContentLight]}>
          {content.map((text, index) => (
            <Text
              key={index}
              style={[styles.sectionText, isLight && styles.sectionTextLight]}
            >
              {text}
            </Text>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      <StatusBar
        barStyle={isLight ? 'dark-content' : 'light-content'}
        backgroundColor={isLight ? '#5A84AD' : '#0F172A'}
      />

      {/* Header Fixo */}
      <View style={[styles.fixedHeader, isLight && styles.fixedHeaderLight]}>
        <View style={styles.headerContent}>
          <Ionicons
            name="document-text"
            size={40}
            color={isLight ? '#5A84AD' : '#fff'}
          />
          <Text style={[styles.title, isLight && styles.titleLight]}>
            Termos de Uso
          </Text>
        </View>
      </View>

      {/* Conteúdo Rolável */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Introdução */}
          {renderSection(
            'introducao',
            'information-circle',
            'Introdução',
            [
              'Bem-vindo ao Dover Mobile, aplicação mobile do sistema Dover ERP.',
              'Ao utilizar este aplicativo, você concorda com os termos e condições aqui estabelecidos.',
              'Caso não concorde com estes termos, por favor, não utilize o aplicativo.',
            ]
          )}

          {/* Uso do Aplicativo */}
          {renderSection(
            'uso',
            'phone-portrait',
            'Uso do Aplicativo',
            [
              'O Dover Mobile é destinado ao gerenciamento de pedidos, produtos, estoque, lojas e usuários.',
              'Você é responsável por manter a confidencialidade de suas credenciais de acesso.',
              'Não é permitido compartilhar sua conta com terceiros.',
              'O uso do aplicativo deve ser feito de acordo com as leis vigentes.',
            ]
          )}

          {/* Privacidade e Dados */}
          {renderSection(
            'privacidade',
            'shield-checkmark',
            'Privacidade e Proteção de Dados',
            [
              'Seus dados são tratados de acordo com a Lei Geral de Proteção de Dados (LGPD).',
              'Coletamos apenas dados necessários para o funcionamento do sistema.',
              'Seus dados são armazenados de forma segura em servidores protegidos.',
              'Não compartilhamos seus dados com terceiros sem seu consentimento.',
              'Você pode solicitar a exclusão de seus dados a qualquer momento.',
            ]
          )}

          {/* Dados Coletados */}
          {renderSection(
            'dados-coletados',
            'folder-open',
            'Dados que Coletamos',
            [
              'Dados de Cadastro:',
              '• Nome completo',
              '• Endereço de e-mail',
              '• Nome de usuário',
              '• Senha (armazenada de forma criptografada)',
              '• Função/Cargo no sistema',
              '',
              'Dados de Uso:',
              '• Pedidos realizados',
              '• Produtos visualizados e gerenciados',
              '• Ajustes de estoque',
              '• Histórico de transações',
              '• Preferências de configuração',
              '',
              'Dados Técnicos:',
              '• Endereço IP',
              '• Tipo e versão do dispositivo',
              '• Sistema operacional',
              '• Identificador único do dispositivo',
              '• Logs de acesso e erros',
            ]
          )}

          {/* Como Usamos os Dados */}
          {renderSection(
            'uso-dados',
            'options',
            'Como Usamos seus Dados',
            [
              'Finalidades Principais:',
              '• Autenticar e autorizar acesso ao sistema',
              '• Processar e gerenciar pedidos',
              '• Manter controle de estoque',
              '• Gerar relatórios e análises',
              '• Personalizar sua experiência no app',
              '',
              'Melhorias e Desenvolvimento:',
              '• Identificar e corrigir bugs',
              '• Desenvolver novos recursos',
              '• Analisar padrões de uso',
              '• Melhorar performance do aplicativo',
              '',
              'Comunicação:',
              '• Enviar notificações sobre pedidos',
              '• Alertas de estoque baixo',
              '• Avisos de segurança',
              '• Atualizações do sistema',
            ]
          )}

          {/* Funcionalidades */}
          {renderSection(
            'funcionalidades',
            'apps',
            'Funcionalidades',
            [
              'Dashboard: Visualização de métricas e KPIs do sistema.',
              'Produtos: Gestão completa de produtos (CRUD).',
              'Estoque: Controle de estoque com ajustes e histórico.',
              'Pedidos: Gerenciamento de pedidos e transações.',
              'Lojas: Visualização de lojas com mapa e geocodificação.',
              'Usuários: Gestão de usuários e permissões (apenas admins).',
              'Perfil: Configurações de conta e preferências.',
            ]
          )}

          {/* Autenticação */}
          {renderSection(
            'autenticacao',
            'lock-closed',
            'Autenticação e Segurança',
            [
              'O acesso ao sistema requer autenticação com usuário e senha.',
              'Utilizamos tokens JWT para garantir a segurança das sessões.',
              'Tokens são armazenados de forma segura no dispositivo.',
              'Sessões expiram após período de inatividade.',
              'Recomendamos o uso de senhas fortes e únicas.',
            ]
          )}

          {/* Armazenamento e Segurança */}
          {renderSection(
            'armazenamento-seguranca',
            'lock-closed',
            'Armazenamento e Segurança',
            [
              'Local de Armazenamento:',
              '• Dados armazenados em servidores seguros no Azure (Brasil)',
              '• Backups regulares e criptografados',
              '• Dados locais no dispositivo (AsyncStorage)',
              '',
              'Medidas de Segurança:',
              '• Criptografia de dados em trânsito (HTTPS/TLS)',
              '• Criptografia de senhas (bcrypt)',
              '• Tokens JWT com expiração',
              '• Autenticação biométrica (opcional)',
              '• Logs de acesso e auditoria',
              '• Firewall e proteção contra ataques',
            ]
          )}

          {/* Integração com APIs */}
          {renderSection(
            'integracao',
            'cloud',
            'Integração com Backend',
            [
              'O aplicativo se conecta a APIs GraphQL e REST.',
              'Em desenvolvimento, usa IP local auto-detectado.',
              'Em produção, conecta-se à API Azure (apidover.azurewebsites.net).',
              'Todas as comunicações são realizadas via HTTPS.',
              'Dados sensíveis são criptografados em trânsito.',
            ]
          )}

          {/* Mapas e Localização */}
          {renderSection(
            'mapas',
            'map',
            'Uso de Mapas e Localização',
            [
              'O app utiliza Google Maps para exibir localização de lojas.',
              'Serviços de geocodificação convertem endereços em coordenadas.',
              'Não rastreamos sua localização sem consentimento.',
              'Dados de localização são usados apenas para funcionalidades do app.',
            ]
          )}

          {/* Armazenamento Local */}
          {renderSection(
            'armazenamento',
            'folder',
            'Armazenamento Local',
            [
              'Alguns dados são armazenados localmente no dispositivo.',
              'AsyncStorage é usado para preferências de usuário.',
              'Tokens de autenticação são armazenados de forma segura.',
              'Você pode limpar dados locais desinstalando o app.',
            ]
          )}

          {/* Compartilhamento de Dados */}
          {renderSection(
            'compartilhamento',
            'share-social',
            'Compartilhamento de Dados',
            [
              'NÃO compartilhamos seus dados pessoais com terceiros para fins comerciais.',
              '',
              'Compartilhamento limitado ocorre apenas com:',
              '• Provedores de infraestrutura (Microsoft Azure)',
              '• Serviços de mapa (Google Maps)',
              '• Equipe de desenvolvimento (apenas para suporte técnico)',
              '',
              'Todos os parceiros são obrigados a:',
              '• Manter confidencialidade',
              '• Usar dados apenas para fins autorizados',
              '• Cumprir com LGPD e regulamentações aplicáveis',
            ]
          )}

          {/* Seus Direitos */}
          {renderSection(
            'direitos',
            'people',
            'Seus Direitos',
            [
              'Conforme LGPD, você tem direito a:',
              '',
              '• Confirmação de tratamento',
              'Verificar se tratamos seus dados e para quais finalidades.',
              '',
              '• Acesso aos dados',
              'Obter cópia de todos os dados que temos sobre você.',
              '',
              '• Correção',
              'Atualizar dados incompletos, inexatos ou desatualizados.',
              '',
              '• Anonimização, bloqueio ou eliminação',
              'Solicitar remoção de dados desnecessários ou tratados incorretamente.',
              '',
              '• Portabilidade',
              'Receber seus dados em formato estruturado (JSON/TXT).',
              '',
              '• Exclusão de dados',
              'Solicitar exclusão completa de sua conta e dados.',
            ]
          )}

          {/* Atualizações */}
          {renderSection(
            'atualizacoes',
            'sync',
            'Atualizações',
            [
              'O aplicativo pode receber atualizações periódicas.',
              'Atualizações podem incluir novos recursos e correções.',
              'Recomendamos manter o app sempre atualizado.',
              'Mudanças significativas nos termos serão comunicadas.',
            ]
          )}

          {/* Limitações de Responsabilidade */}
          {renderSection(
            'limitacoes',
            'alert-circle',
            'Limitações de Responsabilidade',
            [
              'O app é fornecido "como está", sem garantias explícitas.',
              'Não nos responsabilizamos por perdas de dados causadas por falhas.',
              'Não garantimos disponibilidade ininterrupta do serviço.',
              'Não nos responsabilizamos por problemas de conectividade.',
              'Recomendamos backups regulares de dados importantes.',
            ]
          )}

          {/* Propriedade Intelectual */}
          {renderSection(
            'propriedade',
            'ribbon',
            'Propriedade Intelectual',
            [
              'Todo o código e design do app são propriedade da Dover.',
              'É proibida a cópia, modificação ou distribuição não autorizada.',
              'Logos e marcas são propriedade de seus respectivos donos.',
              'Tecnologias utilizadas: React Native, Expo, TypeScript, MongoDB, FastAPI.',
            ]
          )}

          {/* Suporte */}
          {renderSection(
            'suporte',
            'help-circle',
            'Suporte e Contato',
            [
              'Para suporte técnico, entre em contato com a equipe Dover.',
              'Reportes de bugs devem ser enviados com detalhes.',
              'Sugestões de melhorias são bem-vindas.',
              'Tempo de resposta pode variar conforme demanda.',
            ]
          )}

          {/* Rescisão */}
          {renderSection(
            'rescisao',
            'close-circle',
            'Rescisão',
            [
              'Podemos suspender seu acesso em caso de violação dos termos.',
              'Você pode encerrar sua conta a qualquer momento.',
              'Dados podem ser retidos conforme exigências legais.',
              'Após rescisão, acesso ao sistema será bloqueado.',
            ]
          )}

          {/* Modificações nos Termos */}
          {renderSection(
            'modificacoes',
            'create',
            'Modificações nos Termos',
            [
              'Podemos atualizar estes termos periodicamente.',
              'Mudanças significativas serão notificadas no app.',
              'Continuar usando o app implica aceitar novos termos.',
              'Versão atual sempre disponível na tela "Termos de Uso".',
            ]
          )}

          {/* Lei Aplicável */}
          {renderSection(
            'lei',
            'scale',
            'Lei Aplicável',
            [
              'Estes termos são regidos pelas leis brasileiras.',
              'Disputas serão resolvidas no foro da comarca da empresa.',
              'Acordo está sujeito à LGPD e demais leis aplicáveis.',
            ]
          )}

          {/* Aceitação */}
          <View style={[styles.acceptanceCard, isLight && styles.acceptanceCardLight]}>
            <Ionicons
              name="checkmark-circle"
              size={40}
              color={isLight ? '#5A84AD' : '#4A90E2'}
            />
            <Text style={[styles.acceptanceTitle, isLight && styles.acceptanceTitleLight]}>
              Ao usar este aplicativo, você concorda com estes termos
            </Text>
            <Text style={[styles.acceptanceText, isLight && styles.acceptanceTextLight]}>
              Última atualização: Novembro 2025
            </Text>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  fixedHeaderLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.95)',
    borderBottomColor: 'rgba(90, 132, 173, 0.2)',
  },
  headerContent: {
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 120,
    paddingBottom: 100,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 8,
  },
  titleLight: {
    color: '#5A84AD',
  },
  content: {
    padding: 20,
  },
  sectionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  sectionCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
    flex: 1,
  },
  sectionTitleLight: {
    color: '#5A84AD',
  },
  accordionIcon: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  accordionIconLight: {
    color: '#5A84AD',
  },
  sectionContent: {
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionContentLight: {
    borderTopColor: 'rgba(90, 132, 173, 0.2)',
  },
  sectionText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 22,
    marginBottom: 8,
  },
  sectionTextLight: {
    color: 'rgba(90, 132, 173, 0.9)',
  },
  acceptanceCard: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderRadius: 16,
    padding: 24,
    marginTop: 20,
    borderWidth: 2,
    borderColor: 'rgba(74, 144, 226, 0.4)',
    alignItems: 'center',
  },
  acceptanceCardLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.15)',
    borderColor: 'rgba(90, 132, 173, 0.4)',
  },
  acceptanceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  acceptanceTitleLight: {
    color: '#5A84AD',
  },
  acceptanceText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  acceptanceTextLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
});
