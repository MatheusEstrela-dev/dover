/**
 * Serviço de Geocodificação
 * Converte endereços brasileiros em coordenadas geográficas
 */

import axios from 'axios';

const NOMINATIM_API = 'https://nominatim.openstreetmap.org';

interface GeocodingResult {
  lat: number;
  lng: number;
}

// Cache em memória para geocodificações (evita chamadas repetidas)
const geocodingCache = new Map<string, GeocodingResult>();

/**
 * Gerar chave única para cache baseada no endereço
 */
const getCacheKey = (rua: string, cidade: string, estado: string, cep?: string): string => {
  return `${cep || 'NOCEP'}_${cidade}_${estado}_${rua}`.toLowerCase().trim();
};

/**
 * Geocodificar endereço completo
 * Usa API do Nominatim (OpenStreetMap) - gratuita e sem necessidade de API key
 */
export const geocodeAddress = async (
  rua: string,
  cidade: string,
  estado: string,
  cep?: string
): Promise<GeocodingResult | null> => {
  try {
    // Formatar endereço para busca
    const addressParts = [rua, cidade, estado, 'Brasil'];
    if (cep) {
      addressParts.unshift(cep);
    }
    const address = addressParts.join(', ');

    console.log('🌍 Geocodificando:', address);

    const response = await axios.get(`${NOMINATIM_API}/search`, {
      params: {
        q: address,
        format: 'json',
        addressdetails: 1,
        limit: 1,
        countrycodes: 'br', // Restringir ao Brasil
      },
      headers: {
        'User-Agent': 'DoverMobileApp/1.0', // Nominatim exige User-Agent
      },
      timeout: 10000,
    });

    if (response.data && response.data.length > 0) {
      const result = response.data[0];
      const coords = {
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon),
      };

      console.log('✅ Coordenadas encontradas:', coords);
      return coords;
    }

    console.warn('⚠️  Nenhuma coordenada encontrada para:', address);
    return null;
  } catch (error: any) {
    console.error('❌ Erro ao geocodificar endereço:', error.message);
    return null;
  }
};

/**
 * Geocodificar endereço por CEP brasileiro
 * Usa ViaCEP para validar endereço + Nominatim para coordenadas
 */
export const geocodeByCEP = async (cep: string): Promise<GeocodingResult | null> => {
  try {
    const cleanCEP = cep.replace(/\D/g, ''); // Remove tudo que não é dígito

    // Validar formato do CEP (8 dígitos)
    if (cleanCEP.length !== 8) {
      console.warn('⚠️  CEP inválido (deve ter 8 dígitos):', cep);
      return null;
    }

    console.log('📮 Buscando CEP:', cleanCEP);

    const viaCepResponse = await axios.get(`https://viacep.com.br/ws/${cleanCEP}/json/`, {
      timeout: 5000,
    });

    if (viaCepResponse.data && !viaCepResponse.data.erro) {
      const addressData = viaCepResponse.data;

      console.log('✅ Endereço ViaCEP:', {
        logradouro: addressData.logradouro,
        bairro: addressData.bairro,
        cidade: addressData.localidade,
        uf: addressData.uf
      });

      // Tentar geocodificar com endereço completo do ViaCEP
      const fullAddress = `${addressData.logradouro}, ${addressData.bairro}, ${addressData.localidade}, ${addressData.uf}, Brasil`;

      const nominatimResponse = await axios.get(`${NOMINATIM_API}/search`, {
        params: {
          q: fullAddress,
          format: 'json',
          addressdetails: 1,
          limit: 1,
          countrycodes: 'br',
        },
        headers: {
          'User-Agent': 'DoverMobileApp/1.0',
        },
        timeout: 10000,
      });

      if (nominatimResponse.data && nominatimResponse.data.length > 0) {
        const result = nominatimResponse.data[0];
        const coords = {
          lat: parseFloat(result.lat),
          lng: parseFloat(result.lon),
        };

        console.log('✅ Coordenadas encontradas via CEP:', coords);
        return coords;
      }

      // Se não encontrou com endereço completo, tentar apenas com cidade
      console.log('🔄 Tentando geocodificar apenas cidade...');
      return geocodeCity(addressData.localidade, addressData.uf);
    }

    console.warn('⚠️  CEP não encontrado:', cleanCEP);
    return null;
  } catch (error: any) {
    console.error('❌ Erro ao buscar CEP:', error.message);
    return null;
  }
};

/**
 * Geocodificar cidade/estado (fallback quando endereço completo falhar)
 */
export const geocodeCity = async (
  cidade: string,
  estado: string
): Promise<GeocodingResult | null> => {
  try {
    const address = `${cidade}, ${estado}, Brasil`;

    console.log('🏙️  Geocodificando cidade:', address);

    const response = await axios.get(`${NOMINATIM_API}/search`, {
      params: {
        city: cidade,
        state: estado,
        country: 'Brazil',
        format: 'json',
        limit: 1,
      },
      headers: {
        'User-Agent': 'DoverMobileApp/1.0',
      },
      timeout: 10000,
    });

    if (response.data && response.data.length > 0) {
      const result = response.data[0];
      const coords = {
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon),
      };

      console.log('✅ Coordenadas da cidade encontradas:', coords);
      return coords;
    }

    console.warn('⚠️  Cidade não encontrada:', address);
    return null;
  } catch (error: any) {
    console.error('❌ Erro ao geocodificar cidade:', error.message);
    return null;
  }
};

/**
 * Coordenadas padrão para cidades brasileiras (fallback manual)
 */
const CITY_COORDINATES: { [key: string]: GeocodingResult } = {
  'Belo Horizonte-MG': { lat: -19.9167, lng: -43.9345 },
  'São Paulo-SP': { lat: -23.5505, lng: -46.6333 },
  'Rio de Janeiro-RJ': { lat: -22.9068, lng: -43.1729 },
  'Brasília-DF': { lat: -15.7801, lng: -47.9292 },
  'Salvador-BA': { lat: -12.9714, lng: -38.5014 },
  'Fortaleza-CE': { lat: -3.7172, lng: -38.5434 },
  'Curitiba-PR': { lat: -25.4284, lng: -49.2733 },
  'Recife-PE': { lat: -8.0476, lng: -34.8770 },
  'Porto Alegre-RS': { lat: -30.0346, lng: -51.2177 },
  'Manaus-AM': { lat: -3.1190, lng: -60.0217 },
};

/**
 * Geocodificar com fallback em múltiplas tentativas
 * Prioriza ViaCEP como referência principal
 */
export const geocodeWithFallback = async (
  rua: string,
  cidade: string,
  estado: string,
  cep?: string
): Promise<GeocodingResult> => {
  // Verificar cache primeiro
  const cacheKey = getCacheKey(rua, cidade, estado, cep);
  const cached = geocodingCache.get(cacheKey);
  if (cached) {
    console.log(`💾 Cache hit para: ${rua}, ${cidade}/${estado}`);
    return cached;
  }

  console.log(`\n🔍 Iniciando geocodificação: ${rua}, ${cidade}/${estado}, CEP: ${cep || 'N/A'}`);

  let result: GeocodingResult | null = null;

  // PRIORIDADE 1: Por CEP (mais confiável para endereços brasileiros)
  if (cep) {
    console.log('📮 Tentativa 1: Geocodificação por CEP (ViaCEP)');
    result = await geocodeByCEP(cep);
    if (result) {
      console.log('✅ Sucesso via CEP!\n');
      geocodingCache.set(cacheKey, result); // Salvar no cache
      return result;
    }
  }

  // PRIORIDADE 2: Apenas cidade/estado (coordenadas do centro da cidade)
  if (cidade && estado) {
    console.log('🏙️  Tentativa 2: Geocodificação por cidade/estado');
    result = await geocodeCity(cidade, estado);
    if (result) {
      console.log('✅ Sucesso via cidade!\n');
      geocodingCache.set(cacheKey, result); // Salvar no cache
      return result;
    }
  }

  // PRIORIDADE 3: Endereço completo via Nominatim
  if (rua && cidade && estado) {
    console.log('🗺️  Tentativa 3: Geocodificação por endereço completo');
    result = await geocodeAddress(rua, cidade, estado, cep);
    if (result) {
      console.log('✅ Sucesso via endereço completo!\n');
      geocodingCache.set(cacheKey, result); // Salvar no cache
      return result;
    }
  }

  // PRIORIDADE 4: Fallback manual (coordenadas pré-cadastradas)
  const cityKey = `${cidade}-${estado}`;
  if (CITY_COORDINATES[cityKey]) {
    console.log('📍 Usando coordenadas pré-cadastradas para:', cityKey);
    console.log('✅ Sucesso via fallback manual!\n');
    result = CITY_COORDINATES[cityKey];
    geocodingCache.set(cacheKey, result); // Salvar no cache
    return result;
  }

  // ÚLTIMO RECURSO: Centro de Belo Horizonte (cidade padrão do projeto)
  console.warn('⚠️  Nenhuma coordenada encontrada, usando centro de BH');
  result = { lat: -19.9167, lng: -43.9345 };
  geocodingCache.set(cacheKey, result); // Salvar no cache
  return result;
};

export default {
  geocodeAddress,
  geocodeByCEP,
  geocodeCity,
  geocodeWithFallback,
};
