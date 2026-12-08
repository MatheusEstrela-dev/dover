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

export default function PrivacyPolicyScreen() {
  const { isLight } = useTheme();
  const [openSection, setOpenSection] = useState<string | null>('compromisso');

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
            name="shield-checkmark"
            size={40}
            color={isLight ? '#5A84AD' : '#fff'}
          />
          <Text style={[styles.title, isLight && styles.titleLight]}>
            Política de Privacidade
          </Text>
          <Text style={[styles.subtitle, isLight && styles.subtitleLight]}>
            Dover Mobile
          </Text>
          <Text style={[styles.version, isLight && styles.versionLight]}>
            Versão 1.0.0 • Atualizado em Novembro 2025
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
          {/* Compromisso com Privacidade */}
          {renderSection(
            'compromisso',
            'heart',
            'Nosso Compromisso com sua Privacidade',
            [
              'O Dover Mobile respeita sua privacidade e está comprometido com a proteção de seus dados pessoais.',
              'Esta política descreve como coletamos, usamos, armazenamos e protegemos suas informações.',
              'Estamos em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).',
            ]
          )}

          {/* Dados Coletados */}
          {renderSection(
            'dados',
            'folder-open',
            '1. Dados que Coletamos',
            [
              '1.1. Dados de Cadastro',
              '• Nome completo',
              '• Endereço de e-mail',
              '• Nome de usuário',
              '• Senha (armazenada de forma criptografada)',
              '• Função/Cargo no sistema',
              '',
              '1.2. Dados de Uso',
              '• Pedidos realizados',
              '• Produtos visualizados e gerenciados',
              '• Ajustes de estoque',
              '• Histórico de transações',
              '• Preferências de configuração',
              '',
              '1.3. Dados Técnicos',
              '• Endereço IP',
              '• Tipo e versão do dispositivo',
              '• Sistema operacional',
              '• Identificador único do dispositivo',
              '• Logs de acesso e erros',
              '• Dados de uso de rede (quando habilitado)',
            ]
          )}

          {/* Como Usamos os Dados */}
          {renderSection(
            'uso',
            'options',
            '2. Como Usamos seus Dados',
            [
              '2.1. Finalidades Principais',
              '• Autenticar e autorizar acesso ao sistema',
              '• Processar e gerenciar pedidos',
              '• Manter controle de estoque',
              '• Gerar relatórios e análises',
              '• Personalizar sua experiência no app',
              '',
              '2.2. Melhorias e Desenvolvimento',
              '• Identificar e corrigir bugs',
              '• Desenvolver novos recursos',
              '• Analisar padrões de uso',
              '• Melhorar performance do aplicativo',
              '',
              '2.3. Comunicação',
              '• Enviar notificações sobre pedidos',
              '• Alertas de estoque baixo',
              '• Avisos de segurança',
              '• Atualizações do sistema',
            ]
          )}

          {/* Base Legal */}
          {renderSection(
            'base-legal',
            'document-text',
            '3. Base Legal (LGPD)',
            [
              '3.1. Tratamos seus dados com base em:',
              '• Execução de contrato (Art. 7º, V)',
              '• Cumprimento de obrigação legal (Art. 7º, II)',
              '• Legítimo interesse (Art. 7º, IX)',
              '• Consentimento quando aplicável (Art. 7º, I)',
              '',
              '3.2. Você tem o direito de:',
              '• Confirmar a existência de tratamento',
              '• Acessar seus dados',
              '• Corrigir dados incompletos ou desatualizados',
              '• Solicitar anonimização ou exclusão',
              '• Revogar consentimento',
              '• Portabilidade de dados',
            ]
          )}

          {/* Compartilhamento */}
          {renderSection(
            'compartilhamento',
            'share-social',
            '4. Compartilhamento de Dados',
            [
              '4.1. NÃO compartilhamos seus dados pessoais com terceiros para fins comerciais.',
              '',
              '4.2. Compartilhamento limitado ocorre apenas com:',
              '• Provedores de infraestrutura (Microsoft Azure)',
              '• Serviços de mapa (Google Maps)',
              '• Equipe de desenvolvimento (apenas para suporte técnico)',
              '',
              '4.3. Todos os parceiros são obrigados a:',
              '• Manter confidencialidade',
              '• Usar dados apenas para fins autorizados',
              '• Cumprir com LGPD e regulamentações aplicáveis',
            ]
          )}

          {/* Armazenamento e Segurança */}
          {renderSection(
            'seguranca',
            'lock-closed',
            '5. Armazenamento e Segurança',
            [
              '5.1. Local de Armazenamento',
              '• Dados armazenados em servidores seguros no Azure (Brasil)',
              '• Backups regulares e criptografados',
              '• Dados locais no dispositivo (AsyncStorage)',
              '',
              '5.2. Medidas de Segurança',
              '• Criptografia de dados em trânsito (HTTPS/TLS)',
              '• Criptografia de senhas (bcrypt)',
              '• Tokens JWT com expiração',
              '• Autenticação biométrica (opcional)',
              '• Logs de acesso e auditoria',
              '• Firewall e proteção contra ataques',
              '',
              '5.3. Retenção de Dados',
              '• Dados de conta: enquanto conta estiver ativa',
              '• Pedidos: 5 anos (conforme legislação fiscal)',
              '• Logs técnicos: 6 meses',
              '• Dados deletados são anonimizados após 30 dias',
            ]
          )}

          {/* Cookies e Tecnologias */}
          {renderSection(
            'cookies',
            'analytics',
            '6. Cookies e Tecnologias Similares',
            [
              '6.1. Armazenamento Local (AsyncStorage)',
              '• Preferências de tema',
              '• Configurações de idioma',
              '• Token de autenticação',
              '• Configurações de privacidade',
              '',
              '6.2. Você pode:',
              '• Desabilitar armazenamento de preferências',
              '• Limpar dados locais via configurações',
              '• Desinstalar o app remove todos os dados locais',
            ]
          )}

          {/* Seus Direitos */}
          {renderSection(
            'direitos',
            'people',
            '7. Seus Direitos',
            [
              '7.1. Conforme LGPD, você tem direito a:',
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
              '',
              '• Informação sobre compartilhamento',
              'Saber com quem compartilhamos seus dados.',
              '',
              '• Revogação de consentimento',
              'Retirar consentimento a qualquer momento.',
            ]
          )}

          {/* Exercer Direitos */}
          {renderSection(
            'exercer',
            'mail',
            '8. Como Exercer seus Direitos',
            [
              '8.1. Pelo Aplicativo:',
              '• Perfil > Preferências > Exportar Dados',
              '• Perfil > Preferências > Excluir Conta',
              '• Perfil > Preferências > Configurações de Privacidade',
              '',
              '8.2. Por E-mail:',
              '• Entre em contato com nossa equipe de suporte',
              '• Responderemos em até 15 dias úteis',
              '• Verificação de identidade pode ser solicitada',
            ]
          )}

          {/* Menores de Idade */}
          {renderSection(
            'menores',
            'person',
            '9. Menores de Idade',
            [
              '9.1. O Dover Mobile não é destinado a menores de 18 anos.',
              '',
              '9.2. Não coletamos intencionalmente dados de menores.',
              '',
              '9.3. Se identificarmos dados de menores:',
              '• Deletaremos imediatamente',
              '• Notificaremos os responsáveis',
              '• Tomaremos medidas para prevenir nova coleta',
            ]
          )}

          {/* Transferência Internacional */}
          {renderSection(
            'transferencia',
            'globe',
            '10. Transferência Internacional',
            [
              '10.1. Seus dados são armazenados no Brasil (Azure Brazil).',
              '',
              '10.2. Em casos excepcionais, dados podem ser transferidos para:',
              '• Estados Unidos (servidores backup do Azure)',
              '• Europa (serviços de geocodificação)',
              '',
              '10.3. Todas as transferências seguem:',
              '• Cláusulas contratuais padrão',
              '• Garantias de proteção adequada',
              '• Conformidade com LGPD (Art. 33)',
            ]
          )}

          {/* Alterações na Política */}
          {renderSection(
            'alteracoes',
            'refresh',
            '11. Alterações nesta Política',
            [
              '11.1. Podemos atualizar esta política periodicamente.',
              '',
              '11.2. Mudanças significativas serão notificadas:',
              '• Aviso no aplicativo',
              '• E-mail para usuários cadastrados',
              '• 30 dias de antecedência para grandes mudanças',
              '',
              '11.3. Versão atual sempre disponível em:',
              '• Perfil > Preferências > Política de Privacidade',
              '• Data de última atualização no topo da política',
            ]
          )}

          {/* Encarregado de Dados */}
          {renderSection(
            'dpo',
            'person-circle',
            '12. Encarregado de Dados (DPO)',
            [
              '12.1. Conforme LGPD (Art. 41), designamos um Encarregado de Proteção de Dados.',
              '',
              '12.2. Contato:',
              '• E-mail: dpo@dover.com.br (exemplo)',
              '• Atendimento: Segunda a Sexta, 9h-18h',
              '• Resposta em até 15 dias úteis',
              '',
              '12.3. O Encarregado pode:',
              '• Aceitar reclamações e comunicações',
              '• Prestar esclarecimentos',
              '• Adotar providências',
              '• Orientar funcionários sobre práticas de proteção',
            ]
          )}

          {/* Incidentes de Segurança */}
          {renderSection(
            'incidentes',
            'alert-circle',
            '13. Incidentes de Segurança',
            [
              '13.1. Em caso de incidente de segurança:',
              '• Notificaremos usuários afetados em até 72 horas',
              '• Informaremos ANPD quando aplicável',
              '• Descreveremos natureza do incidente',
              '• Indicaremos medidas tomadas',
              '• Forneceremos recomendações de segurança',
              '',
              '13.2. Canais de comunicação:',
              '• E-mail cadastrado',
              '• Notificação no aplicativo',
              '• Aviso na tela de login',
            ]
          )}

          {/* Conformidade Legal */}
          {renderSection(
            'conformidade',
            'shield-checkmark',
            '14. Conformidade Legal',
            [
              '14.1. Esta política está em conformidade com:',
              '• LGPD - Lei nº 13.709/2018',
              '• Marco Civil da Internet - Lei nº 12.965/2014',
              '• Código de Defesa do Consumidor - Lei nº 8.078/1990',
              '',
              '14.2. Autoridade competente:',
              '• ANPD - Autoridade Nacional de Proteção de Dados',
              '• Site: www.gov.br/anpd',
            ]
          )}

          {/* Equipe */}
          <View style={[styles.footerCard, isLight && styles.footerCardLight]}>
            <Ionicons
              name="shield-checkmark"
              size={32}
              color={isLight ? '#5A84AD' : '#4A90E2'}
              style={styles.footerIcon}
            />
            <Text style={[styles.footerTitle, isLight && styles.footerTitleLight]}>
              Sua Privacidade é Nossa Prioridade
            </Text>
            <Text style={[styles.footerText, isLight && styles.footerTextLight]}>
              Trabalhamos continuamente para proteger seus dados
            </Text>
            <Text style={[styles.footerText, isLight && styles.footerTextLight]}>
              e garantir transparência em todas as operações.
            </Text>
            <Text style={[styles.footerSubtext, isLight && styles.footerSubtextLight]}>
              Desenvolvido pela Equipe Dover • Em conformidade com LGPD
            </Text>
          </View>

          {/* Contato */}
          <View style={[styles.contactCard, isLight && styles.contactCardLight]}>
            <Ionicons
              name="mail"
              size={40}
              color={isLight ? '#5A84AD' : '#4A90E2'}
            />
            <Text style={[styles.contactTitle, isLight && styles.contactTitleLight]}>
              Dúvidas sobre Privacidade?
            </Text>
            <Text style={[styles.contactText, isLight && styles.contactTextLight]}>
              Entre em contato com nosso Encarregado de Dados
            </Text>
            <Text style={[styles.contactEmail, isLight && styles.contactEmailLight]}>
              dpo@dover.com.br
            </Text>
            <Text style={[styles.contactSubtext, isLight && styles.contactSubtextLight]}>
              Responderemos em até 15 dias úteis
            </Text>
          </View>

          {/* Aceitação */}
          <View style={[styles.acceptanceCard, isLight && styles.acceptanceCardLight]}>
            <Ionicons
              name="checkmark-circle"
              size={40}
              color={isLight ? '#5A84AD' : '#4A90E2'}
            />
            <Text style={[styles.acceptanceTitle, isLight && styles.acceptanceTitleLight]}>
              Ao usar este aplicativo, você concorda com esta política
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
    paddingBottom: 20,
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
    paddingTop: 180,
    paddingBottom: 100,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 12,
  },
  titleLight: {
    color: '#5A84AD',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 4,
  },
  subtitleLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  version: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    marginTop: 4,
  },
  versionLight: {
    color: 'rgba(90, 132, 173, 0.6)',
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
  footerCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 24,
    marginTop: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  footerCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  footerIcon: {
    marginBottom: 12,
  },
  footerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  footerTitleLight: {
    color: '#5A84AD',
  },
  footerText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 4,
  },
  footerTextLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  footerSubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    marginTop: 8,
  },
  footerSubtextLight: {
    color: 'rgba(90, 132, 173, 0.6)',
  },
  contactCard: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'rgba(74, 144, 226, 0.4)',
    alignItems: 'center',
  },
  contactCardLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.15)',
    borderColor: 'rgba(90, 132, 173, 0.4)',
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  contactTitleLight: {
    color: '#5A84AD',
  },
  contactText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 12,
  },
  contactTextLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  contactEmail: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A90E2',
    textAlign: 'center',
    marginBottom: 8,
  },
  contactEmailLight: {
    color: '#5A84AD',
  },
  contactSubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
  },
  contactSubtextLight: {
    color: 'rgba(90, 132, 173, 0.6)',
  },
  acceptanceCard: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderRadius: 16,
    padding: 24,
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
