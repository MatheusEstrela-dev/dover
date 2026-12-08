/**
 * MiniMap Component
 * Renderiza um minimapa com coordenadas geográficas usando Google Maps Static API
 * Compatível com Expo - não requer configuração nativa
 */

import React, { useState } from 'react';
import { StyleSheet, View, Text, Image, ActivityIndicator } from 'react-native';

interface MiniMapProps {
  latitude: number;
  longitude: number;
  title?: string;
  description?: string;
  height?: number;
  width?: number | string;
  zoom?: number;
  markerColor?: string;
  mapType?: 'roadmap' | 'satellite' | 'terrain' | 'hybrid';
  interactive?: boolean; // Propriedade adicional para compatibilidade
  showMarker?: boolean;   // Propriedade adicional para compatibilidade
}

const GOOGLE_MAPS_API_KEY = '<GOOGLE_MAPS_API_KEY>';

export default function MiniMap({
  latitude,
  longitude,
  title,
  description,
  height = 150,
  width = '100%',
  zoom = 15,
  markerColor = 'red',
  mapType = 'roadmap',
  interactive = false,
  showMarker = true,
}: MiniMapProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Validar coordenadas
  if (!latitude || !longitude || latitude === 0 || longitude === 0 || isNaN(latitude) || isNaN(longitude)) {
    return (
      <View style={[styles.container, { height, width }]}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>❌ Erro ao carregar mapa</Text>
          <Text style={styles.errorSubtext}>Coordenadas inválidas</Text>
        </View>
      </View>
    );
  }

  // Construir URL da Google Maps Static API
  const mapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${latitude},${longitude}&zoom=${zoom}&size=600x${Math.round(height * 2)}&scale=2&maptype=${mapType}&markers=color:${markerColor}%7C${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`;

  return (
    <View style={[styles.container, { height, width }]}>
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#2196F3" />
          <Text style={styles.loadingText}>Carregando mapa...</Text>
        </View>
      )}

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>❌ Erro ao carregar mapa</Text>
        </View>
      ) : (
        <Image
          source={{ uri: mapUrl }}
          style={styles.map}
          resizeMode="cover"
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setError(true);
          }}
        />
      )}

      {/* Overlay com informações */}
      {title && !loading && !error && (
        <View style={styles.overlay}>
          <Text style={styles.overlayText} numberOfLines={1}>
            📍 {title}
          </Text>
        </View>
      )}

      {/* Badge de coordenadas (opcional) */}
      {!loading && !error && (
        <View style={styles.coordsBadge}>
          <Text style={styles.coordsText}>
            {latitude.toFixed(6)}, {longitude.toFixed(6)}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#E8E8E8',
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  placeholderText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    zIndex: 10,
  },
  loadingText: {
    marginTop: 8,
    color: '#666',
    fontSize: 12,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 0, 0.1)',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  errorSubtext: {
    color: '#999',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 4,
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  overlayText: {
    textAlign: 'center',
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },
  coordsBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  coordsText: {
    fontSize: 9,
    color: '#333',
    fontWeight: '500',
    fontFamily: 'monospace',
  },
});
