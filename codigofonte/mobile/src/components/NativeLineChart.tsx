import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';

interface LineChartData {
  label: string;
  value: number;
}

interface NativeLineChartProps {
  data: LineChartData[];
  title: string;
  isLight?: boolean;
}

const { width: screenWidth } = Dimensions.get('window');

export default function NativeLineChart({ data, title, isLight = false }: NativeLineChartProps) {
  const maxValue = Math.max(...data.map(item => item.value));
  const minValue = Math.min(...data.map(item => item.value));
  const range = maxValue - minValue;
  const chartHeight = 120;
  const chartWidth = screenWidth - 80;

  return (
    <View style={[styles.container, isLight && styles.containerLight]}>
      <Text style={[styles.title, isLight && styles.titleLight]}>{title}</Text>
      
      <View style={styles.chartContainer}>
        <View style={styles.chart}>
          {data.map((item, index) => {
            const normalizedValue = range > 0 ? (item.value - minValue) / range : 0.5;
            const y = chartHeight - (normalizedValue * chartHeight);
            const x = (index / (data.length - 1)) * chartWidth;
            
            return (
              <View key={index}>
                <View
                  style={[
                    styles.dataPoint,
                    {
                      left: x - 4,
                      top: y - 4,
                      backgroundColor: isLight ? '#5A84AD' : '#fff',
                    }
                  ]}
                />
                <Text style={[styles.dataLabel, isLight && styles.dataLabelLight]}>
                  {item.value}
                </Text>
              </View>
            );
          })}
          
          {/* Linha conectando os pontos */}
          <View style={styles.lineContainer}>
            {data.slice(0, -1).map((_, index) => {
              const currentY = range > 0 ? chartHeight - (((data[index].value - minValue) / range) * chartHeight) : chartHeight / 2;
              const nextY = range > 0 ? chartHeight - (((data[index + 1].value - minValue) / range) * chartHeight) : chartHeight / 2;
              const currentX = (index / (data.length - 1)) * chartWidth;
              const nextX = ((index + 1) / (data.length - 1)) * chartWidth;
              
              const angle = Math.atan2(nextY - currentY, nextX - currentX) * (180 / Math.PI);
              const distance = Math.sqrt(Math.pow(nextX - currentX, 2) + Math.pow(nextY - currentY, 2));
              
              return (
                <View
                  key={index}
                  style={[
                    styles.line,
                    {
                      left: currentX,
                      top: currentY,
                      width: distance,
                      transform: [{ rotate: `${angle}deg` }],
                      backgroundColor: isLight ? '#5A84AD' : '#fff',
                    }
                  ]}
                />
              );
            })}
          </View>
        </View>
        
        <View style={styles.labelsContainer}>
          {data.map((item, index) => (
            <Text key={index} style={[styles.label, isLight && styles.labelLight]}>
              {item.label}
            </Text>
          ))}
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
  chart: {
    height: 140,
    width: '100%',
    position: 'relative',
    marginBottom: 16,
  },
  lineContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  line: {
    position: 'absolute',
    height: 2,
  },
  dataPoint: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    zIndex: 1,
  },
  dataLabel: {
    position: 'absolute',
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
    top: -20,
    left: -10,
    textAlign: 'center',
    minWidth: 20,
  },
  dataLabelLight: {
    color: '#5A84AD',
  },
  labelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 8,
  },
  label: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    flex: 1,
  },
  labelLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
});
