import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
    Alert,
    Dimensions,
    Image,
    Linking,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

interface TeamMember {
  id: string;
  name: string;
  role: string;
  instagramPhoto: string;
  linkedinUrl: string;
  githubUrl: string;
  instagramUrl: string;
}

export default function AboutScreen() {
  const { isLight } = useTheme();
  const [imageErrors, setImageErrors] = useState<{ [key: string]: boolean }>({});

  const gradientColors = isLight 
    ? ['#5A84AD', '#DADADA']
    : ['#0F172A', '#19334C'];

  const teamMembers: TeamMember[] = [
    {
      id: 'matheus-estrela',
      name: 'Matheus Estrela',
      role: 'Desenvolvedor',
      instagramPhoto: 'https://github.com/MatheusEstrela-dev.png',
      linkedinUrl: 'https://www.linkedin.com/in/matheus-estrela-32072a104/',
      githubUrl: 'https://github.com/MatheusEstrela-dev',
      instagramUrl: 'https://www.instagram.com/matheus_estrela'
    },
    {
      id: 'arthur-isidorio',
      name: 'Arthur Isidório',
      role: 'Desenvolvedor',
      instagramPhoto: 'https://github.com/ArthurFilgueira.png',
      linkedinUrl: 'https://www.linkedin.com/in/arthur-isidorio-6225aa295/',
      githubUrl: 'https://github.com/ArthurFilgueira',
      instagramUrl: 'https://www.instagram.com/arthur.isidorio1?igsh=bWJuaDl3dXUyNGMy'
    },
    {
      id: 'yuji-ohashi',
      name: 'Yuji Ohashi',
      role: 'Desenvolvedor',
      instagramPhoto: 'https://github.com/OhasiYuji.png',
      linkedinUrl: 'https://www.linkedin.com/in/yujiabico/',
      githubUrl: 'https://github.com/OhasiYuji',
      instagramUrl: 'https://www.instagram.com/og.ohashi/?igsh=MWhrZGoxZmhhcnNk'
    },
    {
      id: 'matheus-vinicio',
      name: 'Matheus Vinício',
      role: 'Desenvolvedor',
      instagramPhoto: 'https://github.com/MatheusVinicio.png',
      linkedinUrl: 'https://www.linkedin.com/in/matheusvinicio/',
      githubUrl: 'https://github.com/MatheusVinicio',
      instagramUrl: 'https://www.instagram.com/matheus_vinicosta?igsh=YW82dzJoZzZqa2Rn'
    },
    {
      id: 'gabriel-brasil',
      name: 'Gabriel Brasil',
      role: 'Desenvolvedor',
      instagramPhoto: 'https://github.com/GabrielGBrasil.png',
      linkedinUrl: 'https://www.linkedin.com/in/gabriel-brasil/',
      githubUrl: 'https://github.com/GabrielGBrasil',
      instagramUrl: 'https://www.instagram.com/gabrielgbrasil?igsh=MWQwcDhrOHhxMWtrZw=='
    },
    {
      id: 'gabriel-nakazato',
      name: 'Gabriel Nakazato',
      role: 'Desenvolvedor',
      instagramPhoto: 'https://github.com/Gabriel-Nakazato.png',
      linkedinUrl: 'https://www.linkedin.com/in/gabriel-nakazato/',
      githubUrl: 'https://github.com/Gabriel-Nakazato',
      instagramUrl: 'https://www.instagram.com/gabrielnakazato?igsh=MTc4MWRydGt1MGRwMA=='
    }
  ];

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLinkPress = async (url: string, platform: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Erro', `Não foi possível abrir o ${platform}`);
      }
    } catch (error) {
      Alert.alert('Erro', `Erro ao abrir ${platform}`);
    }
  };

  const renderTeamMember = (member: TeamMember) => {
    const hasError = imageErrors[member.id];
    
    return (
      <View key={member.id} style={[styles.memberCard, isLight && styles.memberCardLight]}>
        <View style={styles.memberHeader}>
          <View style={[styles.photoContainer, isLight && styles.photoContainerLight]}>
            {!hasError ? (
              <Image
                source={{ uri: member.instagramPhoto }}
                style={styles.memberPhoto}
                onError={() => {
                  console.log(`Erro ao carregar imagem de ${member.name}`);
                  setImageErrors(prev => ({ ...prev, [member.id]: true }));
                }}
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarText}>{getInitials(member.name)}</Text>
              </View>
            )}
          </View>
          <View style={styles.memberInfo}>
            <Text style={[styles.memberName, isLight && styles.memberNameLight]}>
              {member.name}
            </Text>
            <Text style={[styles.memberRole, isLight && styles.memberRoleLight]}>
              {member.role}
            </Text>
          </View>
        </View>
      
        <View style={styles.socialLinks}>
        <TouchableOpacity
          style={[styles.socialButton, styles.linkedinButton]}
          onPress={() => handleLinkPress(member.linkedinUrl, 'LinkedIn')}
        >
          <Text style={styles.socialButtonText}>💼 LinkedIn</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.socialButton, styles.githubButton]}
          onPress={() => handleLinkPress(member.githubUrl, 'GitHub')}
        >
          <Text style={styles.socialButtonText}>💻 GitHub</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.socialButton, styles.instagramButton]}
          onPress={() => handleLinkPress(member.instagramUrl, 'Instagram')}
        >
          <Text style={styles.socialButtonText}>📸 Instagram</Text>
        </TouchableOpacity>
      </View>
      </View>
    );
  };

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      <StatusBar 
        barStyle={isLight ? "dark-content" : "light-content"} 
        backgroundColor={isLight ? "#5A84AD" : "#0F172A"} 
      />
      
      {/* Header Fixo */}
      <View style={[styles.fixedHeader, isLight && styles.fixedHeaderLight]}>
        <View style={styles.headerContent}>
          <Text style={[styles.title, isLight && styles.titleLight]}>
            🥚 Easter Egg
          </Text>
          <Text style={[styles.subtitle, isLight && styles.subtitleLight]}>
            Team Dover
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
           <View style={styles.teamSection}>
            <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
              👥 Nossa Equipe
            </Text>
            
            {teamMembers.map(renderTeamMember)}
          </View>

          <View style={[styles.footerCard, isLight && styles.footerCardLight]}>
            <Text style={[styles.footerTitle, isLight && styles.footerTitleLight]}>
              💡 Desenvolvido com ❤️
            </Text>
            <Text style={[styles.footerText, isLight && styles.footerTextLight]}>
              React Native • Expo • TypeScript • MongoDB • FastAPI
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
    paddingTop: 140,
    paddingBottom: 100,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  titleLight: {
    color: '#5A84AD',
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  subtitleLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  content: {
    padding: 20,
  },
  infoCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  infoCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  infoTitleLight: {
    color: '#5A84AD',
  },
  infoText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 24,
  },
  infoTextLight: {
    color: 'rgba(90, 132, 173, 0.9)',
  },
  teamSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  sectionTitleLight: {
    color: '#5A84AD',
  },
  memberCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  memberCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  memberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  photoContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  photoContainerLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.1)',
    borderColor: 'rgba(90, 132, 173, 0.3)',
  },
  memberPhoto: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  avatarFallback: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  memberNameLight: {
    color: '#5A84AD',
  },
  memberRole: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  memberRoleLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  socialLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  socialButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  linkedinButton: {
    backgroundColor: '#0077B5',
  },
  githubButton: {
    backgroundColor: '#333',
  },
  instagramButton: {
    backgroundColor: '#E4405F',
  },
  socialButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  footerCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  footerCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  footerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  footerTitleLight: {
    color: '#5A84AD',
  },
  footerText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  footerTextLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
});
