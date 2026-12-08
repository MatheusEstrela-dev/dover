/**
 * Dover Mobile - Tela de Manual do Sistema
 * Tela completa para exibir o manual do usuário
 */

import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export default function ManualScreen() {
  const { isLight } = useTheme();
  const { t } = useLanguage();
  const [openSection, setOpenSection] = useState<string | null>('intro');

  const gradientColors = isLight 
    ? ['#5A84AD', '#DADADA']
    : ['#0F172A', '#19334C'];

  const toggleSection = (sectionId: string) => {
    setOpenSection(openSection === sectionId ? null : sectionId);
  };

  return (
    <LinearGradient
      colors={gradientColors}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar
        barStyle={isLight ? 'dark-content' : 'light-content'}
        backgroundColor={gradientColors[0]}
      />

      {/* Header Fixo */}
      <View style={[styles.fixedHeader, isLight && styles.fixedHeaderLight]}>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, isLight && styles.headerTitleLight]}>
            📖 {t('manual.title')}
          </Text>
          <Text style={[styles.headerSubtitle, isLight && styles.headerSubtitleLight]}>
            {t('manual.subtitle')}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={true}
      >
        {/* Seção 1: Introdução */}
        <View style={[styles.manualSection, isLight && styles.manualSectionLight]}>
          <TouchableOpacity
            style={styles.manualSectionHeader}
            onPress={() => toggleSection('intro')}
          >
            <Text style={[styles.manualSectionTitle, isLight && styles.manualSectionTitleLight]}>
              {t('manual.intro.title')}
            </Text>
            <Text style={styles.accordionIcon}>{openSection === 'intro' ? '−' : '+'}</Text>
          </TouchableOpacity>
          {openSection === 'intro' && (
            <View style={styles.manualSectionContent}>
              <Text style={[styles.manualText, isLight && styles.manualTextLight]}>
                {t('manual.intro.content1')}
              </Text>
              <Text style={[styles.manualText, isLight && styles.manualTextLight, { marginTop: 12 }]}>
                {t('manual.intro.content2')}
              </Text>
              <View style={styles.bulletList}>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>
                  • <Text style={styles.boldText}>{t('manual.intro.performance')}</Text>: {t('manual.intro.performanceDesc')}
                </Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>
                  • <Text style={styles.boldText}>{t('manual.intro.rotas')}</Text>: {t('manual.intro.rotasDesc')}
                </Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>
                  • <Text style={styles.boldText}>{t('manual.intro.produtos')}</Text>: {t('manual.intro.produtosDesc')}
                </Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>
                  • <Text style={styles.boldText}>{t('manual.intro.pedidos')}</Text>: {t('manual.intro.pedidosDesc')}
                </Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>
                  • <Text style={styles.boldText}>{t('manual.intro.lojas')}</Text>: {t('manual.intro.lojasDesc')}
                </Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>
                  • <Text style={styles.boldText}>{t('manual.intro.estoque')}</Text>: {t('manual.intro.estoqueDesc')}
                </Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>
                  • <Text style={styles.boldText}>{t('manual.intro.rh')}</Text>: {t('manual.intro.rhDesc')}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Seção 2: Performance */}
        <View style={[styles.manualSection, isLight && styles.manualSectionLight]}>
          <TouchableOpacity
            style={styles.manualSectionHeader}
            onPress={() => toggleSection('performance')}
          >
            <Text style={[styles.manualSectionTitle, isLight && styles.manualSectionTitleLight]}>
              {t('manual.performance.title')}
            </Text>
            <Text style={styles.accordionIcon}>{openSection === 'performance' ? '−' : '+'}</Text>
          </TouchableOpacity>
          {openSection === 'performance' && (
            <View style={styles.manualSectionContent}>
              <Text style={[styles.manualText, isLight && styles.manualTextLight]}>
                {t('manual.performance.content1')}
              </Text>
              <Text style={[styles.manualText, isLight && styles.manualTextLight, { marginTop: 12 }]}>
                {t('manual.performance.content2')}
              </Text>
              <View style={styles.bulletList}>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.performance.item1')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.performance.item2')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.performance.item3')}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Seção 3: Produtos e Estoque */}
        <View style={[styles.manualSection, isLight && styles.manualSectionLight]}>
          <TouchableOpacity
            style={styles.manualSectionHeader}
            onPress={() => toggleSection('produtos')}
          >
            <Text style={[styles.manualSectionTitle, isLight && styles.manualSectionTitleLight]}>
              {t('manual.produtos.title')}
            </Text>
            <Text style={styles.accordionIcon}>{openSection === 'produtos' ? '−' : '+'}</Text>
          </TouchableOpacity>
          {openSection === 'produtos' && (
            <View style={styles.manualSectionContent}>
              <Text style={[styles.manualText, isLight && styles.manualTextLight]}>
                {t('manual.produtos.content1')}
              </Text>
              <Text style={[styles.manualSubsectionTitle, isLight && styles.manualSubsectionTitleLight, { marginTop: 16 }]}>
                {t('manual.produtos.catalogo')}
              </Text>
              <Text style={[styles.manualText, isLight && styles.manualTextLight, { marginTop: 8 }]}>
                {t('manual.produtos.catalogoDesc')}
              </Text>
              <View style={styles.bulletList}>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.produtos.catalogoItem1')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.produtos.catalogoItem2')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.produtos.catalogoItem3')}</Text>
              </View>
              <Text style={[styles.manualSubsectionTitle, isLight && styles.manualSubsectionTitleLight, { marginTop: 16 }]}>
                {t('manual.produtos.estoque')}
              </Text>
              <Text style={[styles.manualText, isLight && styles.manualTextLight, { marginTop: 8 }]}>
                {t('manual.produtos.estoqueDesc')}
              </Text>
              <View style={styles.bulletList}>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.produtos.estoqueItem1')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.produtos.estoqueItem2')}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Seção 4: Pedidos */}
        <View style={[styles.manualSection, isLight && styles.manualSectionLight]}>
          <TouchableOpacity
            style={styles.manualSectionHeader}
            onPress={() => toggleSection('pedidos')}
          >
            <Text style={[styles.manualSectionTitle, isLight && styles.manualSectionTitleLight]}>
              {t('manual.pedidos.title')}
            </Text>
            <Text style={styles.accordionIcon}>{openSection === 'pedidos' ? '−' : '+'}</Text>
          </TouchableOpacity>
          {openSection === 'pedidos' && (
            <View style={styles.manualSectionContent}>
              <Text style={[styles.manualText, isLight && styles.manualTextLight]}>
                {t('manual.pedidos.content1')}
              </Text>
              <Text style={[styles.manualText, isLight && styles.manualTextLight, { marginTop: 12 }]}>
                {t('manual.pedidos.content2')}
              </Text>
              <View style={styles.bulletList}>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.pedidos.item1')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.pedidos.item2')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.pedidos.item3')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.pedidos.item4')}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Seção 5: Rotas */}
        <View style={[styles.manualSection, isLight && styles.manualSectionLight]}>
          <TouchableOpacity
            style={styles.manualSectionHeader}
            onPress={() => toggleSection('rotas')}
          >
            <Text style={[styles.manualSectionTitle, isLight && styles.manualSectionTitleLight]}>
              {t('manual.rotas.title')}
            </Text>
            <Text style={styles.accordionIcon}>{openSection === 'rotas' ? '−' : '+'}</Text>
          </TouchableOpacity>
          {openSection === 'rotas' && (
            <View style={styles.manualSectionContent}>
              <Text style={[styles.manualText, isLight && styles.manualTextLight]}>
                {t('manual.rotas.content1')}
              </Text>
              <Text style={[styles.manualText, isLight && styles.manualTextLight, { marginTop: 12 }]}>
                {t('manual.rotas.content2')}
              </Text>
              <View style={styles.bulletList}>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.rotas.item1')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.rotas.item2')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.rotas.item3')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.rotas.item4')}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Seção 6: Lojas */}
        <View style={[styles.manualSection, isLight && styles.manualSectionLight]}>
          <TouchableOpacity
            style={styles.manualSectionHeader}
            onPress={() => toggleSection('lojas')}
          >
            <Text style={[styles.manualSectionTitle, isLight && styles.manualSectionTitleLight]}>
              {t('manual.lojas.title')}
            </Text>
            <Text style={styles.accordionIcon}>{openSection === 'lojas' ? '−' : '+'}</Text>
          </TouchableOpacity>
          {openSection === 'lojas' && (
            <View style={styles.manualSectionContent}>
              <Text style={[styles.manualText, isLight && styles.manualTextLight]}>
                {t('manual.lojas.content1')}
              </Text>
              <View style={styles.bulletList}>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.lojas.item1')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.lojas.item2')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.lojas.item3')}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Seção 7: RH */}
        <View style={[styles.manualSection, isLight && styles.manualSectionLight]}>
          <TouchableOpacity
            style={styles.manualSectionHeader}
            onPress={() => toggleSection('rh')}
          >
            <Text style={[styles.manualSectionTitle, isLight && styles.manualSectionTitleLight]}>
              {t('manual.rh.title')}
            </Text>
            <Text style={styles.accordionIcon}>{openSection === 'rh' ? '−' : '+'}</Text>
          </TouchableOpacity>
          {openSection === 'rh' && (
            <View style={styles.manualSectionContent}>
              <Text style={[styles.manualText, isLight && styles.manualTextLight]}>
                {t('manual.rh.content1')}
              </Text>
              <Text style={[styles.manualText, isLight && styles.manualTextLight, { marginTop: 12 }]}>
                {t('manual.rh.content2')}
              </Text>
              <View style={styles.bulletList}>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.rh.item1')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.rh.item2')}</Text>
                <Text style={[styles.bulletItem, isLight && styles.bulletItemLight]}>{t('manual.rh.item3')}</Text>
              </View>
            </View>
          )}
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
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 40) : 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    minHeight: 100,
  },
  fixedHeaderLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  headerContent: {
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerTitleLight: {
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    lineHeight: 20,
  },
  headerSubtitleLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingTop: Platform.OS === 'android' 
      ? (StatusBar.currentHeight || 40) + 120
      : 160,
    paddingHorizontal: 20,
    paddingBottom: 40,
    flexGrow: 1,
  },
  manualSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  manualSectionLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  manualSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  manualSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    flex: 1,
  },
  manualSectionTitleLight: {
    color: '#333',
  },
  accordionIcon: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  manualSectionContent: {
    padding: 16,
    paddingTop: 0,
  },
  manualText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 22,
  },
  manualTextLight: {
    color: '#333',
  },
  manualSubsectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  manualSubsectionTitleLight: {
    color: '#333',
  },
  bulletList: {
    marginTop: 12,
  },
  bulletItem: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 22,
    marginBottom: 8,
  },
  bulletItemLight: {
    color: '#333',
  },
  boldText: {
    fontWeight: 'bold',
  },
});

