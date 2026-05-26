'use client';

import {
  BarChart2Icon, ArrowLeftIcon, FileTextIcon, MapPinIcon,
  NavigationIcon, CheckCircle2Icon, InfoIcon, LayersIcon,
  SatelliteIcon, ThermometerIcon, ShieldCheckIcon,
} from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useState, useCallback } from 'react';
import type { GeoJSON } from 'geojson';

const LocationPickerMap = dynamic(
  () => import('./location-picker-map').then(m => m.LocationPickerMap),
  { ssr: false, loading: () => <MapSkeleton /> }
);

type InputMode = 'car' | 'latLng' | 'map';

const REPORT_LAYERS = [
  { icon: SatelliteIcon,   color: '#3ddc84', label: 'Satellite vegetation (NDVI)' },
  { icon: LayersIcon,      color: '#00d4ff', label: 'Soil & land use analysis' },
  { icon: ThermometerIcon, color: '#f5a623', label: 'Climate & temperature risk' },
  { icon: ShieldCheckIcon, color: '#a855f7', label: 'Environmental compliance' },
];

function MapSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center rounded-xl"
      style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
      <p className="text-xs" style={{ color: 'var(--muted)' }}>Loading map…</p>
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
      {children}
    </label>
  );
}

function StyledInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl px-4 py-3 text-sm outline-none transition-all ${props.className ?? ''}`}
      style={{
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        color: 'var(--fg)',
        caretColor: 'var(--green)',
      }}
      onFocus={e => (e.currentTarget.style.borderColor = 'rgba(61,220,132,.4)')}
      onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
    />
  );
}

export function NewScoreReportScreen() {
  const router = useRouter();

  const [mode, setMode] = useState<InputMode>('car');
  const [car, setCar] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [geojson, setGeojson] = useState<GeoJSON | null>(null);
  const [plantedAreaHa, setPlantedAreaHa] = useState('');
  const [crop, setCrop] = useState('');
  const [error, setError] = useState('');

  const handlePolygon = useCallback((g: GeoJSON | null) => {
    setGeojson(g);
    setError('');
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!plantedAreaHa || isNaN(parseFloat(plantedAreaHa)) || parseFloat(plantedAreaHa) <= 0) {
      setError('Planted area must be a positive number.'); return;
    }
    if (!crop.trim()) { setError('Crop type is required.'); return; }

    const base: Record<string, string> = { plantedAreaHa, crop: crop.trim() };

    if (mode === 'car') {
      if (!car.trim()) { setError('Tax ID code is required.'); return; }
      base.car = car.trim();
    } else if (mode === 'latLng') {
      const latN = parseFloat(lat);
      const lngN = parseFloat(lng);
      if (isNaN(latN) || isNaN(lngN)) { setError('Enter valid latitude and longitude.'); return; }
      base.lat = String(latN);
      base.lng = String(lngN);
    } else {
      if (!geojson) { setError('Draw a polygon on the map to define the property area.'); return; }
      base.geojson = JSON.stringify(geojson);
    }

    router.push(`/app/score-report?${new URLSearchParams(base).toString()}`);
  };

  const polygonArea = geojson ? computeApproxAreaHa(geojson) : null;
  const isMapMode = mode === 'map';

  return (
    <main className="flex flex-1 flex-col">

      {/* Page header */}
      <header className="flex items-center gap-4 border-b px-8 py-5"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <Link href="/app"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:text-white"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--muted)' }}>
          <ArrowLeftIcon className="size-4" />
        </Link>
        <div>
          <h1 className="text-lg font-black tracking-tight leading-none">New Score Report</h1>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
            Fill in the property details to generate a complete analysis
          </p>
        </div>
      </header>

      {/* Body — two-col on large screens, single-col (map expanded) when in map mode */}
      <div className={`flex flex-1 ${isMapMode ? 'flex-col lg:flex-row' : 'flex-col lg:flex-row'}`}>

        {/* ── Left: form ── */}
        <div className={`flex flex-col border-b lg:border-b-0 lg:border-r ${isMapMode ? 'lg:w-80 shrink-0' : 'lg:w-[420px] shrink-0'}`}
          style={{ borderColor: 'var(--border)' }}>
          <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-0">

            {/* Location section */}
            <section className="border-b p-6" style={{ borderColor: 'var(--border)' }}>
              <p className="mb-4 text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                Property location
              </p>

              {/* Mode tabs */}
              <div className="mb-5 flex gap-1 rounded-xl p-1" style={{ background: 'var(--surface-2)' }}>
                {([
                  { id: 'car',    icon: FileTextIcon,   label: 'Tax ID Code' },
                  { id: 'latLng', icon: NavigationIcon, label: 'Lat / Lng' },
                  { id: 'map',    icon: MapPinIcon,      label: 'Draw' },
                ] as const).map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => { setMode(tab.id); setError(''); }}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-bold transition-all"
                    style={{
                      background: mode === tab.id ? 'rgba(61,220,132,.12)' : 'transparent',
                      color: mode === tab.id ? 'var(--green)' : 'var(--muted)',
                      border: mode === tab.id ? '1px solid rgba(61,220,132,.25)' : '1px solid transparent',
                    }}>
                    <tab.icon className="size-3.5" />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* CAR */}
              {mode === 'car' && (
                <div className="flex flex-col gap-1.5">
                  <FieldLabel>Tax ID Code</FieldLabel>
                  <StyledInput
                    value={car}
                    onChange={e => setCar(e.target.value)}
                    placeholder="ES-3202207-AABA8DD8038F4BF681C40F44A98163F1"
                    className="font-mono text-xs"
                  />
                  <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                    Rural Environmental Registry identifier
                  </p>
                </div>
              )}

              {/* Lat / Lng */}
              {mode === 'latLng' && (
                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <FieldLabel>Latitude</FieldLabel>
                      <StyledInput
                        type="number" step="any"
                        value={lat} onChange={e => setLat(e.target.value)}
                        placeholder="-15.7801"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <FieldLabel>Longitude</FieldLabel>
                      <StyledInput
                        type="number" step="any"
                        value={lng} onChange={e => setLng(e.target.value)}
                        placeholder="-47.9292"
                      />
                    </div>
                  </div>
                  <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                    Decimal degrees. The system will locate the rural property at these coordinates.
                  </p>
                </div>
              )}

              {/* Draw map — status only in sidebar */}
              {mode === 'map' && (
                <div className="flex flex-col gap-3">
                  {geojson ? (
                    <div className="flex items-center justify-between rounded-xl px-3.5 py-3"
                      style={{ background: 'rgba(61,220,132,.08)', border: '1px solid rgba(61,220,132,.2)' }}>
                      <div className="flex items-center gap-2">
                        <CheckCircle2Icon className="size-4 shrink-0" style={{ color: 'var(--green)' }} />
                        <div>
                          <p className="text-xs font-bold" style={{ color: 'var(--green)' }}>Polygon captured</p>
                          {polygonArea !== null && (
                            <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                              ~{polygonArea.toFixed(1)} ha estimated
                            </p>
                          )}
                        </div>
                      </div>
                      <button type="button" onClick={() => setGeojson(null)}
                        className="rounded-lg px-2.5 py-1 text-[10px] font-bold transition-opacity hover:opacity-70"
                        style={{ background: 'var(--surface-2)', color: 'var(--muted)', border: '1px solid var(--border)' }}>
                        Clear
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2.5 rounded-xl px-3.5 py-3"
                      style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                      <InfoIcon className="size-4 mt-0.5 shrink-0" style={{ color: 'var(--muted)' }} />
                      <p className="text-[11px] leading-relaxed" style={{ color: 'var(--muted)' }}>
                        Use the <strong style={{ color: 'var(--fg-2)' }}>polygon</strong> or{' '}
                        <strong style={{ color: 'var(--fg-2)' }}>rectangle</strong> tool on the map
                        to draw the property boundary. You can edit or redraw at any time.
                      </p>
                    </div>
                  )}

                  {/* GeoJSON preview */}
                  {geojson && (
                    <details>
                      <summary className="cursor-pointer text-[10px] font-bold uppercase tracking-widest select-none"
                        style={{ color: 'var(--muted)' }}>
                        View GeoJSON
                      </summary>
                      <pre className="mt-2 max-h-36 overflow-auto rounded-lg p-3 text-[10px] leading-relaxed"
                        style={{ background: 'var(--surface-2)', color: 'var(--fg-2)', border: '1px solid var(--border)' }}>
                        {JSON.stringify(geojson, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              )}
            </section>

            {/* Crop section */}
            <section className="border-b p-6" style={{ borderColor: 'var(--border)' }}>
              <p className="mb-4 text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                Crop details
              </p>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <FieldLabel>Crop Type</FieldLabel>
                  <StyledInput
                    value={crop}
                    onChange={e => setCrop(e.target.value)}
                    placeholder="e.g.: soybean, corn, sugarcane"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <FieldLabel>Planted Area (ha)</FieldLabel>
                  <StyledInput
                    type="number" min="0.1" step="0.1"
                    value={plantedAreaHa}
                    onChange={e => setPlantedAreaHa(e.target.value)}
                    placeholder="e.g.: 150.5"
                  />
                </div>
              </div>
            </section>

            {/* Error + actions */}
            <section className="flex flex-col gap-4 p-6 mt-auto">
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl px-4 py-3"
                  style={{ background: 'rgba(255,77,77,.08)', border: '1px solid rgba(255,77,77,.2)' }}>
                  <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-red-500" />
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--danger)' }}>{error}</p>
                </div>
              )}

              <button type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-black uppercase tracking-wider transition-all hover:opacity-90 hover:-translate-y-0.5"
                style={{ background: 'var(--green)', color: '#000', boxShadow: '0 0 28px rgba(61,220,132,.25)' }}>
                <BarChart2Icon className="size-4" />
                Generate Report
              </button>

              <Link href="/app"
                className="text-center text-xs font-medium transition-colors hover:text-white"
                style={{ color: 'var(--muted)' }}>
                Cancel
              </Link>
            </section>
          </form>
        </div>

        {/* ── Right panel ── */}
        <div className="flex flex-1 flex-col">

          {/* Map mode: full-height Leaflet map */}
          {isMapMode && (
            <div className="flex-1" style={{ minHeight: 400 }}>
              <LocationPickerMap onPolygon={handlePolygon} geojson={geojson} />
            </div>
          )}

          {/* Non-map mode: informational panel */}
          {!isMapMode && (
            <div className="flex flex-1 flex-col justify-center gap-8 px-10 py-12">
              {/* What you'll get */}
              <div>
                <p className="mb-5 text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                  What your report will include
                </p>
                <div className="flex flex-col gap-3">
                  {REPORT_LAYERS.map(({ icon: Icon, color, label }) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg"
                        style={{ background: `${color}12`, border: `1px solid ${color}22` }}>
                        <Icon className="size-4" style={{ color }} />
                      </div>
                      <span className="text-sm" style={{ color: 'var(--fg-2)' }}>{label}</span>
                    </div>
                  ))}
                  <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                    + 25 more data layers processed in parallel
                  </p>
                </div>
              </div>

              {/* How it works */}
              <div className="rounded-2xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                  How it works
                </p>
                <ol className="flex flex-col gap-2.5">
                  {[
                    'Identify the rural property via CAR, coordinates, or drawn boundary',
                    'Each data layer is fetched and processed in parallel',
                    'Results are aggregated into a single risk score and narrative report',
                  ].map((step, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black"
                        style={{ background: 'rgba(61,220,132,.12)', color: 'var(--green)', border: '1px solid rgba(61,220,132,.2)' }}>
                        {i + 1}
                      </span>
                      <span className="text-xs leading-relaxed" style={{ color: 'var(--fg-2)' }}>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>

      </div>
    </main>
  );
}

function computeApproxAreaHa(geojson: GeoJSON): number | null {
  const rings: [number, number][][] = [];

  const collect = (coords: unknown) => {
    if (
      Array.isArray(coords) &&
      coords.length > 0 &&
      Array.isArray(coords[0]) &&
      Array.isArray(coords[0][0]) &&
      typeof coords[0][0][0] === 'number'
    ) {
      rings.push(coords[0] as [number, number][]);
    }
  };

  if (geojson.type === 'FeatureCollection') {
    for (const f of geojson.features) {
      if (f.geometry?.type === 'Polygon') collect(f.geometry.coordinates);
    }
  } else if (geojson.type === 'Feature' && geojson.geometry?.type === 'Polygon') {
    collect(geojson.geometry.coordinates);
  } else if (geojson.type === 'Polygon') {
    collect((geojson as { coordinates: unknown }).coordinates);
  }

  if (rings.length === 0) return null;

  const DEG2RAD = Math.PI / 180;
  const R = 6371000;

  let totalM2 = 0;
  for (const ring of rings) {
    let area = 0;
    const n = ring.length;
    for (let i = 0; i < n - 1; i++) {
      const [lng1, lat1] = ring[i];
      const [lng2, lat2] = ring[i + 1];
      area +=
        (lng2 - lng1) * DEG2RAD *
        (2 + Math.sin(lat1 * DEG2RAD) + Math.sin(lat2 * DEG2RAD));
    }
    totalM2 += Math.abs(area * R * R) / 2;
  }

  return totalM2 / 10000;
}
