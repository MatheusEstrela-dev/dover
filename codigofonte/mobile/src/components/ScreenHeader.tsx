/**
 * ScreenHeader Component
 * Header reutilizável para todas as telas
 * Segue princípios DRY e SOLID (Single Responsibility)
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface ScreenHeaderProps {
  icon?: string;
  title: string;
  subtitle?: string;
  backgroundColor?: string;
  total?: number;
  totalLabel?: string;
}

export default function ScreenHeader({
  icon,
  title,
  subtitle,
  backgroundColor,
  total,
  totalLabel,
}: ScreenHeaderProps) {
  const { isLight } = useTheme();

  // Extrair número do subtitle se não for fornecido diretamente
  const extractTotal = () => {
    if (total !== undefined) return total;
    if (subtitle) {
      const match = subtitle.match(/(\d+)/);
      return match ? parseInt(match[1]) : undefined;
    }
    return undefined;
  };

  const totalValue = extractTotal();
  const displayLabel = totalLabel || subtitle?.replace(/\d+/, '').trim() || '';

  return (
    <View
      style={[
        styles.header,
        isLight && styles.headerLight,
        backgroundColor && { backgroundColor },
      ]}
    >
      <Text style={[styles.headerTitle, isLight && styles.headerTitleLight]}>
        {icon && `${icon} `}
        {title}
      </Text>
      {subtitle && !totalValue && (
        <Text style={[styles.headerSubtitle, isLight && styles.headerSubtitleLight]}>
          {subtitle}
        </Text>
      )}
      {totalValue !== undefined && (
        <View style={styles.totalContainer}>
          <View style={[styles.totalBadge, isLight && styles.totalBadgeLight]}>
            <Text style={[styles.totalNumber, isLight && styles.totalNumberLight]}>
              {totalValue}
            </Text>
          </View>
          {displayLabel && (
            <Text style={[styles.totalLabel, isLight && styles.totalLabelLight]}>
              {displayLabel}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  headerLight: {
    // Transparent by default, can be overridden
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  headerTitleLight: {
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#ccc',
  },
  headerSubtitleLight: {
    color: '#666',
  },
  totalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  totalBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalBadgeLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(5, 150, 105, 0.3)',
  },
  totalNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
  },
  totalNumberLight: {
    color: '#059669',
  },
  totalLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  totalLabelLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
});
