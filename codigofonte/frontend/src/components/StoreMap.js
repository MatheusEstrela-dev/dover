import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix para ícones do Leaflet no React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Componente auxiliar para centralizar o mapa
function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 15);
    }
  }, [center, map]);
  return null;
}

const StoreMap = ({ cep, rua, cidade, estado, name }) => {
  const [coordinates, setCoordinates] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCoordinates = async () => {
      if (!cep && !cidade) {
        setError('CEP ou cidade necessários para exibir o mapa');
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Tenta geocodificar usando Nominatim (OpenStreetMap)
        const address = rua
          ? `${rua}, ${cidade}, ${estado}, Brasil`
          : `${cep}, ${cidade}, ${estado}, Brasil`;

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            address
          )}&limit=1`,
          {
            headers: {
              'User-Agent': 'Dover-ERP-App/1.0',
            },
          }
        );

        if (!response.ok) throw new Error('Falha ao buscar coordenadas');

        const data = await response.json();

        if (data && data.length > 0) {
          setCoordinates({
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
          });
        } else {
          setError('Localização não encontrada para este endereço');
        }
      } catch (err) {
        console.error('Erro ao buscar coordenadas:', err);
        setError('Erro ao carregar o mapa. Tente novamente.');
      } finally {
        setLoading(false);
      }
    };

    fetchCoordinates();
  }, [cep, rua, cidade, estado]);

  if (loading) {
    return (
      <div style={{
        height: '200px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px'
      }}>
        <p>Carregando mapa...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        height: '200px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff3cd',
        borderRadius: '8px',
        border: '1px solid #ffc107',
        padding: '20px',
        textAlign: 'center'
      }}>
        <p style={{ color: '#856404', margin: 0 }}>⚠️ {error}</p>
      </div>
    );
  }

  if (!coordinates) {
    return null;
  }

  return (
    <div style={{ height: '200px', borderRadius: '8px', overflow: 'hidden' }}>
      <MapContainer
        center={[coordinates.lat, coordinates.lng]}
        zoom={15}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[coordinates.lat, coordinates.lng]}>
          <Popup>
            <strong>{name}</strong>
            <br />
            {rua && `${rua}, `}
            {cidade} - {estado}
            <br />
            CEP: {cep}
          </Popup>
        </Marker>
        <MapRecenter center={[coordinates.lat, coordinates.lng]} />
      </MapContainer>
    </div>
  );
};

export default StoreMap;
