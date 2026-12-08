import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';

interface BarChartData {
  label: string;
  value: number;
  color: string;
}

interface NativeBarChartProps {
  data: BarChartData[];
  title: string;
  isLight?: boolean;
}

const { width: screenWidth } = Dimensions.get('window');

export default function NativeBarChart({ data, title, isLight = false }: NativeBarChartProps) {
  const maxValue = Math.max(...data.map(item => item.value));
  const chartWidth = screenWidth - 80;

  return (
    <View style={[styles.container, isLight && styles.containerLight]}>
      <Text style={[styles.title, isLight && styles.titleLight]}>{title}</Text>
      
      <View style={styles.chartContainer}>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * 120;
          const percentage = ((item.value / maxValue) * 100).toFixed(1);
          
          return (
            <View key={index} style={styles.barContainer}>
              <View style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: item.color,
                    }
                  ]}
                />
                <Text style={[styles.value, isLight && styles.valueLight]}>
                  {item.value}
                </Text>
              </View>
              <Text style={[styles.label, isLight && styles.labelLight]}>
                {item.label}
              </Text>
              <Text style={[styles.percentage, isLight && styles.percentageLight]}>
                {percentage}%
              </Text>
            </View>
          );
        })}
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
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 160,
    paddingHorizontal: 8,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  barWrapper: {
    alignItems: 'center',
    height: 140,
    justifyContent: 'flex-end',
  },
  bar: {
    width: 30,
    borderRadius: 4,
    marginBottom: 4,
  },
  value: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  valueLight: {
    color: '#5A84AD',
  },
  label: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 4,
  },
  labelLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  percentage: {
    fontSize: 9,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    marginTop: 2,
  },
  percentageLight: {
    color: 'rgba(90, 132, 173, 0.6)',
  },
});
