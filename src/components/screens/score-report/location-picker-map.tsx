'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import type { GeoJSON as GeoJSONType } from 'geojson';

import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';

export interface Props {
  onPolygon: (geojson: GeoJSONType | null) => void;
  geojson: GeoJSONType | null;
}

// leaflet-draw is old CJS: it does `root.L.Draw = {}; root.L.Draw.Event = {}`
// so window.L must be the real Leaflet namespace object (not the ES module wrapper).
async function loadLeafletDraw() {
  const Lmod = await import('leaflet');
  // With bundlers the actual namespace is on .default; fall back to the module itself
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const L = (Lmod as any).default ?? Lmod;
  // Expose as window.L so leaflet-draw can find and mutate it
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).L = L;
  await import('leaflet-draw');
  // window.L now has Draw + Control.Draw attached by the side-effect
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (window as any).L as typeof L & { Draw: any };
}

function DrawControl({ onPolygon, geojson }: Props) {
  const map = useMap();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const drawnLayersRef = useRef<any>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (drawnLayersRef.current) return;

    let cancelled = false;

    loadLeafletDraw().then((L) => {
      if (cancelled) return;

      const drawnItems = new L.FeatureGroup();
      map.addLayer(drawnItems);
      drawnLayersRef.current = drawnItems;

      const drawControl = new L.Control.Draw({
        edit: { featureGroup: drawnItems, remove: true },
        draw: {
          polygon: {
            allowIntersection: false,
            shapeOptions: { color: '#3ddc84', fillColor: '#3ddc84', fillOpacity: 0.15, weight: 2 },
          },
          rectangle: {
            shapeOptions: { color: '#3ddc84', fillColor: '#3ddc84', fillOpacity: 0.15, weight: 2 },
          },
          polyline: false,
          circle: false,
          circlemarker: false,
          marker: false,
        },
      });
      map.addControl(drawControl);

      const emitGeojson = () => {
        const layers = drawnLayersRef.current;
        if (!layers) return;
        if (layers.getLayers().length === 0) { onPolygon(null); return; }
        onPolygon(layers.toGeoJSON() as GeoJSONType);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      map.on(L.Draw.Event.CREATED, (e: any) => {
        drawnLayersRef.current?.clearLayers();
        drawnLayersRef.current?.addLayer(e.layer);
        emitGeojson();
      });
      map.on(L.Draw.Event.EDITED, emitGeojson);
      map.on(L.Draw.Event.DELETED, emitGeojson);

      cleanupRef.current = () => {
        map.removeControl(drawControl);
        map.removeLayer(drawnItems);
        drawnLayersRef.current = null;
      };
    });

    return () => {
      cancelled = true;
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, [map, onPolygon]);

  useEffect(() => {
    if (!geojson || !drawnLayersRef.current) return;
    const layers = drawnLayersRef.current;
    if (layers.getLayers().length > 0) return;

    import('leaflet').then((L) => {
      const gLayer = L.geoJSON(geojson as Parameters<typeof L.geoJSON>[0], {
        style: { color: '#3ddc84', fillColor: '#3ddc84', fillOpacity: 0.15, weight: 2 },
      });
      gLayer.eachLayer((l) => layers.addLayer(l));
    });
  }, [geojson]);

  return null;
}

export function LocationPickerMap({ onPolygon, geojson }: Props) {
  return (
    <MapContainer
      center={[-14.235, -51.925]}
      zoom={4}
      style={{ width: '100%', height: '100%' }}
      zoomControl
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <DrawControl onPolygon={onPolygon} geojson={geojson} />
    </MapContainer>
  );
}
