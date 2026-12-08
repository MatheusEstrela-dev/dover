/**
 * Dover Mobile - Utilitário de Formatação de Data e Hora
 * Gerencia diferentes padrões de formatação de data e hora
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type DateFormat = 
  | 'DD/MM/YYYY'      // 25/12/2024
  | 'MM/DD/YYYY'      // 12/25/2024
  | 'YYYY-MM-DD'      // 2024-12-25
  | 'DD-MM-YYYY'      // 25-12-2024
  | 'DD de MMMM de YYYY'  // 25 de dezembro de 2024
  | 'DD/MM/YY';       // 25/12/24

export type TimeFormat = 
  | 'HH:mm'           // 14:30
  | 'HH:mm:ss'        // 14:30:45
  | 'hh:mm A'         // 02:30 PM
  | 'hh:mm:ss A';     // 02:30:45 PM

const DATE_FORMAT_KEY = '@Dover:dateFormat';
const TIME_FORMAT_KEY = '@Dover:timeFormat';

// Formatos padrão
const DEFAULT_DATE_FORMAT: DateFormat = 'DD/MM/YYYY';
const DEFAULT_TIME_FORMAT: TimeFormat = 'HH:mm';

/**
 * Salva o formato de data selecionado
 */
export const saveDateFormat = async (format: DateFormat): Promise<void> => {
  try {
    await AsyncStorage.setItem(DATE_FORMAT_KEY, format);
    console.log('✅ Formato de data salvo:', format);
  } catch (error) {
    console.error('❌ Erro ao salvar formato de data:', error);
    throw error;
  }
};

/**
 * Salva o formato de hora selecionado
 */
export const saveTimeFormat = async (format: TimeFormat): Promise<void> => {
  try {
    await AsyncStorage.setItem(TIME_FORMAT_KEY, format);
    console.log('✅ Formato de hora salvo:', format);
  } catch (error) {
    console.error('❌ Erro ao salvar formato de hora:', error);
    throw error;
  }
};

/**
 * Carrega o formato de data salvo
 */
export const getDateFormat = async (): Promise<DateFormat> => {
  try {
    const format = await AsyncStorage.getItem(DATE_FORMAT_KEY);
    return (format as DateFormat) || DEFAULT_DATE_FORMAT;
  } catch (error) {
    console.error('❌ Erro ao carregar formato de data:', error);
    return DEFAULT_DATE_FORMAT;
  }
};

/**
 * Carrega o formato de hora salvo
 */
export const getTimeFormat = async (): Promise<TimeFormat> => {
  try {
    const format = await AsyncStorage.getItem(TIME_FORMAT_KEY);
    return (format as TimeFormat) || DEFAULT_TIME_FORMAT;
  } catch (error) {
    console.error('❌ Erro ao carregar formato de hora:', error);
    return DEFAULT_TIME_FORMAT;
  }
};

/**
 * Formata uma data de acordo com o formato selecionado
 */
export const formatDate = (date: Date | string, format: DateFormat): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) {
    return 'Data inválida';
  }

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const yearShort = String(year).slice(-2);
  
  const monthNames = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
  ];

  switch (format) {
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    case 'DD-MM-YYYY':
      return `${day}-${month}-${year}`;
    case 'DD de MMMM de YYYY':
      return `${day} de ${monthNames[d.getMonth()]} de ${year}`;
    case 'DD/MM/YY':
      return `${day}/${month}/${yearShort}`;
    default:
      return `${day}/${month}/${year}`;
  }
};

/**
 * Formata uma hora de acordo com o formato selecionado
 */
export const formatTime = (date: Date | string, format: TimeFormat): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) {
    return 'Hora inválida';
  }

  const hours24 = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  
  const hours12 = hours24 % 12 || 12;
  const ampm = hours24 >= 12 ? 'PM' : 'AM';

  switch (format) {
    case 'HH:mm':
      return `${String(hours24).padStart(2, '0')}:${minutes}`;
    case 'HH:mm:ss':
      return `${String(hours24).padStart(2, '0')}:${minutes}:${seconds}`;
    case 'hh:mm A':
      return `${String(hours12).padStart(2, '0')}:${minutes} ${ampm}`;
    case 'hh:mm:ss A':
      return `${String(hours12).padStart(2, '0')}:${minutes}:${seconds} ${ampm}`;
    default:
      return `${String(hours24).padStart(2, '0')}:${minutes}`;
  }
};

/**
 * Formata data e hora juntas
 */
export const formatDateTime = (
  date: Date | string,
  dateFormat: DateFormat,
  timeFormat: TimeFormat
): string => {
  return `${formatDate(date, dateFormat)} ${formatTime(date, timeFormat)}`;
};

/**
 * Lista de formatos de data disponíveis com descrições
 */
export const DATE_FORMATS: Array<{ value: DateFormat; label: string; example: string }> = [
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY', example: '25/12/2024' },
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY', example: '12/25/2024' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD', example: '2024-12-25' },
  { value: 'DD-MM-YYYY', label: 'DD-MM-YYYY', example: '25-12-2024' },
  { value: 'DD de MMMM de YYYY', label: 'DD de MMMM de YYYY', example: '25 de dezembro de 2024' },
  { value: 'DD/MM/YY', label: 'DD/MM/YY', example: '25/12/24' },
];

/**
 * Lista de formatos de hora disponíveis com descrições
 */
export const TIME_FORMATS: Array<{ value: TimeFormat; label: string; example: string }> = [
  { value: 'HH:mm', label: '24 horas (HH:mm)', example: '14:30' },
  { value: 'HH:mm:ss', label: '24 horas com segundos', example: '14:30:45' },
  { value: 'hh:mm A', label: '12 horas (AM/PM)', example: '02:30 PM' },
  { value: 'hh:mm:ss A', label: '12 horas com segundos', example: '02:30:45 PM' },
];

