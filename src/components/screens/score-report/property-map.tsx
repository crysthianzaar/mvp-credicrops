'use client';

import { useEffect } from 'react';
import { MapContainer, Polygon, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

type Props = {
  centroid: { latitude: number; longitude: number };
  geometryPolygon: Array<[number, number]>;
};

function FitBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      map.fitBounds(positions, { padding: [16, 16] });
    }
  }, [map, positions]);
  return null;
}

export function PropertyMap({ centroid, geometryPolygon }: Props) {
  const positions = geometryPolygon
    .filter((p): p is [number, number] => Array.isArray(p) && p.length === 2)
    .map(([lng, lat]) => [lat, lng] as [number, number]);

  const center: [number, number] = [centroid.latitude, centroid.longitude];

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: '100%', width: '100%', background: '#0b1418' }}
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution=""
      />
      {positions.length > 0 && (
        <>
          <Polygon
            positions={positions}
            pathOptions={{
              color: '#3ddc84',
              fillColor: '#3ddc84',
              fillOpacity: 0.15,
              weight: 2
            }}
          />
          <FitBounds positions={positions} />
        </>
      )}
    </MapContainer>
  );
}
