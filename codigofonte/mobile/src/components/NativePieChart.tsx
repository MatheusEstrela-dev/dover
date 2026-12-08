import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';

interface PieChartData {
  name: string;
  value: number;
  color: string;
}

interface NativePieChartProps {
  data: PieChartData[];
  title: string;
  isLight?: boolean;
}

const { width: screenWidth } = Dimensions.get('window');

export default function NativePieChart({ data, title, isLight = false }: NativePieChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <View style={[styles.container, isLight && styles.containerLight]}>
      <Text style={[styles.title, isLight && styles.titleLight]}>{title}</Text>
      
      <View style={styles.chartContainer}>
        <View style={styles.pieContainer}>
          {data.map((item, index) => {
            const percentage = (item.value / total) * 100;
            const angle = (item.value / total) * 360;
            
            return (
              <View key={index} style={styles.pieItem}>
                <View style={[styles.colorIndicator, { backgroundColor: item.color }]} />
                <View style={styles.pieInfo}>
                  <Text style={[styles.pieLabel, isLight && styles.pieLabelLight]}>
                    {item.name}
                  </Text>
                  <Text style={[styles.pieValue, isLight && styles.pieValueLight]}>
                    {item.value} ({percentage.toFixed(1)}%)
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
        
        <View style={styles.summaryContainer}>
          <Text style={[styles.totalLabel, isLight && styles.totalLabelLight]}>
            Total: {total}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  containerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'center',
  },
  titleLight: {
    color: '#5A84AD',
  },
  chartContainer: {
    alignItems: 'center',
  },
  pieContainer: {
    width: '100%',
    marginBottom: 16,
  },
  pieItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  colorIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  pieInfo: {
    flex: 1,
  },
  pieLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  pieLabelLight: {
    color: '#5A84AD',
  },
  pieValue: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  pieValueLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  summaryContainer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    width: '100%',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  totalLabelLight: {
    color: '#5A84AD',
  },
});
