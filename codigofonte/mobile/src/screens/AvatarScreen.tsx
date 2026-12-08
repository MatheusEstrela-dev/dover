/**
 * Dover Mobile - Tela de Seleção de Avatares
 * Permite ao usuário escolher e trocar seu avatar
 */

import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { AVATARS, Avatar, getSelectedAvatar, saveSelectedAvatar } from '../utils/avatarUtils';

export default function AvatarScreen() {
  const { theme, isLight, colors } = useTheme();
  const { t } = useLanguage();
  const [selectedAvatarId, setSelectedAvatarId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const gradientColors = [colors.gradientStart, colors.gradientEnd] as const;

  useEffect(() => {
    loadSelectedAvatar();
  }, []);

  const loadSelectedAvatar = async () => {
    try {
      const avatar = await getSelectedAvatar();
      if (avatar) {
        setSelectedAvatarId(avatar.id);
      }
    } catch (error) {
      console.error('Erro ao carregar avatar:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarSelect = async (avatar: Avatar) => {
    try {
      await saveSelectedAvatar(avatar.id);
      setSelectedAvatarId(avatar.id);
      
      // Notificar outras telas sobre a mudança de avatar
      // @ts-ignore
      if (global.onAvatarChanged) {
        // @ts-ignore
        global.onAvatarChanged(avatar);
      }
      
      // Voltar para o Dashboard imediatamente após selecionar
      // @ts-ignore
      if (global.navigateToHome) {
        // @ts-ignore
        global.navigateToHome();
      }
    } catch (error) {
      console.error('Erro ao salvar avatar:', error);
      Alert.alert('Erro', 'Não foi possível salvar o avatar selecionado.');
    }
  };

  const renderAvatarItem = ({ item }: { item: Avatar }) => {
    const isSelected = selectedAvatarId === item.id;

    return (
      <TouchableOpacity
        style={[
          styles.avatarContainer,
          isLight && styles.avatarContainerLight,
          isSelected && styles.avatarContainerSelected,
          isSelected && isLight && styles.avatarContainerSelectedLight,
        ]}
        onPress={() => handleAvatarSelect(item)}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.avatarCircle,
            { backgroundColor: item.color },
            isSelected && styles.avatarCircleSelected,
          ]}
        >
          <Text style={styles.avatarEmoji}>{item.emoji}</Text>
        </View>
        {isSelected && (
          <View style={styles.checkmarkContainer}>
            <Text style={styles.checkmark}>✓</Text>
          </View>
        )}
      </TouchableOpacity>
    );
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
        backgroundColor={isLight ? '#5A84AD' : '#0F172A'}
      />

      {/* Cabeçalho Fixo */}
      <View style={[styles.fixedHeader, isLight && styles.fixedHeaderLight]}>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, isLight && styles.headerTitleLight]}>
            Escolha seu Avatar
          </Text>
          <Text style={[styles.headerSubtitle, isLight && styles.headerSubtitleLight]}>
            Toque em um avatar para selecioná-lo
          </Text>
        </View>
      </View>

      {/* Lista de Avatares */}
      <View style={styles.content}>
        <FlatList
          data={AVATARS}
          renderItem={renderAvatarItem}
          keyExtractor={(item) => item.id}
          numColumns={5}
          contentContainerStyle={styles.avatarList}
          showsVerticalScrollIndicator={false}
          initialNumToRender={30}
        />
      </View>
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
    zIndex: 10,
    backgroundColor: '#0F172A',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  fixedHeaderLight: {
    backgroundColor: '#5A84AD',
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerTitleLight: {
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  headerSubtitleLight: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  content: {
    flex: 1,
    marginTop: 140,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  avatarList: {
    paddingVertical: 20,
  },
  avatarContainer: {
    flex: 1,
    aspectRatio: 1,
    margin: 8,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarContainerLight: {
    // Mesmo estilo para tema claro
  },
  avatarContainerSelected: {
    borderRadius: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 2,
    borderColor: '#10B981',
  },
  avatarContainerSelectedLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: '#059669',
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  avatarCircleSelected: {
    borderColor: '#10B981',
    borderWidth: 3,
  },
  avatarEmoji: {
    fontSize: 32,
  },
  checkmarkContainer: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

