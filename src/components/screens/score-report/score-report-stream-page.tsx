'use client';

import { useScoreReportStream } from '@/lib/api/score';
import {
  CalendarCheck,
  CheckCircle2Icon,
  CloudRain,
  Loader2Icon,
  Map,
  Mountain,
  Shield,
  Thermometer,
  Leaf,
  XCircleIcon
} from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

const PropertyMap = dynamic(() => import('./property-map').then(m => m.PropertyMap), { ssr: false });

const LAYER_ORDER = ['vegetation', 'soil', 'climate', 'environmental', 'landUse', 'temperature', 'topography', 'zarc'] as const;

const LAYER_LABELS: Record<string, string> = {
  vegetation: 'Vegetation', soil: 'Soil', climate: 'Climate', environmental: 'Environmental',
  landUse: 'Land Use', temperature: 'Temperature', topography: 'Topography', zarc: 'ZARC'
};

const LAYER_ICONS: Record<string, React.ElementType> = {
  vegetation: Leaf, soil: Mountain, climate: CloudRain, environmental: Shield,
  landUse: Map, temperature: Thermometer, topography: Mountain, zarc: CalendarCheck
};

function StreamContent() {
  const searchParams = useSearchParams();
  const car = searchParams.get('car') ?? '';
  const latRaw = searchParams.get('lat');
  const lngRaw = searchParams.get('lng');
  const geojsonRaw = searchParams.get('geojson') ?? '';
  const plantedAreaHa = parseFloat(searchParams.get('plantedAreaHa') ?? '0');
  const crop = searchParams.get('crop') ?? '';

  const lat = latRaw !== null ? parseFloat(latRaw) : null;
  const lng = lngRaw !== null ? parseFloat(lngRaw) : null;

  const hasLocation =
    car.length > 0 ||
    (lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng)) ||
    geojsonRaw.length > 0;

  const input = hasLocation && plantedAreaHa > 0 && crop
    ? car
      ? { car, plantedAreaHa, crop }
      : geojsonRaw
        ? { geojson: geojsonRaw, plantedAreaHa, crop }
        : { lat: lat!, lng: lng!, plantedAreaHa, crop }
    : null;
  const state = useScoreReportStream(input);

  if (!input) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
        <p style={{ color: 'var(--muted)' }}>Invalid parameters.</p>
        <Link href="/app/score-report/new"
          className="rounded-xl px-5 py-2.5 text-sm font-bold"
          style={{ background: 'var(--green)', color: '#000' }}>
          New analysis
        </Link>
      </main>
    );
  }

  if (state.fatalError || state.connectionLost) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
        <div className="max-w-md rounded-2xl p-6 text-center" style={{ background: 'var(--surface)', border: '1px solid rgba(255,77,77,.2)' }}>
          <XCircleIcon className="mx-auto mb-3 size-8" style={{ color: 'var(--danger)' }} />
          <h2 className="mb-2 font-bold">Generation failed</h2>
          <p className="mb-4 text-sm" style={{ color: 'var(--muted)' }}>
            {state.fatalError ?? 'Connection lost during generation.'}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button onClick={() => window.location.reload()}
              className="rounded-xl px-5 py-2.5 text-sm font-bold"
              style={{ background: 'var(--green)', color: '#000' }}>
              Try again
            </button>
            <Link href="/app/score-report/new"
              className="rounded-xl px-5 py-2.5 text-sm font-bold"
              style={{ background: 'var(--surface-2)', color: 'var(--fg)', border: '1px solid var(--border)' }}>
              New analysis
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col p-8">
      <header className="mb-6">
        <h1 className="text-2xl font-black tracking-tight">Generating report…</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
          Each layer is processed in parallel. The report is ready once all layers complete.
        </p>
      </header>

      {/* Property card */}
      <div className="card-sat mb-6 rounded-2xl overflow-hidden">
        {state.property ? (
          <>
            <div className="px-5 py-4">
              <p className="font-semibold">{state.property.city} / {state.property.state}</p>
              <p className="mt-0.5 font-mono text-xs" style={{ color: 'var(--muted)' }}>{state.property.carCode}</p>
              <div className="mt-2 flex gap-4 text-xs" style={{ color: 'var(--muted)' }}>
                <span>{state.property.totalAreaHa.toFixed(1)} ha total</span>
                <span>{state.property.fiscalModules} módulos fiscais</span>
              </div>
            </div>
            <div style={{ height: 200 }}>
              <PropertyMap
                centroid={state.property.centroid}
                geometryPolygon={state.property.geometryPolygon}
              />
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3 px-5 py-6">
            <Loader2Icon className="size-5 animate-spin" style={{ color: 'var(--muted)' }} />
            <span className="text-sm" style={{ color: 'var(--muted)' }}>
              Resolving property geometry from SICAR…
            </span>
          </div>
        )}
      </div>

      {/* Layers */}
      <ul className="flex flex-col gap-2" aria-live="polite">
        {LAYER_ORDER.map(name => {
          const status = state.layers[name] ?? 'pending';
          const Icon = LAYER_ICONS[name] ?? Leaf;
          const errorMsg = state.layerErrors[name];

          return (
            <li key={name} className="card-sat rounded-xl transition-opacity"
              style={{ opacity: status === 'pending' ? 0.55 : 1 }}>
              <div className="flex items-center gap-3 px-4 py-3">
                <Icon className="size-4 shrink-0" style={{ color: 'var(--muted)' }} />
                <div className="flex-1">
                  <span className="text-sm font-medium">{LAYER_LABELS[name]}</span>
                  {status === 'error' && errorMsg ? (
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--danger)' }}>{errorMsg}</p>
                  ) : null}
                </div>
                <StatusChip status={status} />
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

function StatusChip({ status }: { status: 'pending' | 'ok' | 'error' }) {
  if (status === 'ok') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
        style={{ background: 'rgba(61,220,132,.12)', color: 'var(--green)', border: '1px solid rgba(61,220,132,.2)' }}>
        <CheckCircle2Icon className="size-3" /> OK
      </span>
    );
  }
  if (status === 'error') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
        style={{ background: 'rgba(255,77,77,.1)', color: 'var(--danger)', border: '1px solid rgba(255,77,77,.2)' }}>
        <XCircleIcon className="size-3" /> ERROR
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
      style={{ background: 'var(--surface-2)', color: 'var(--muted)', border: '1px solid var(--border)' }}>
      <Loader2Icon className="size-3 animate-spin" /> PROCESSING
    </span>
  );
}

export function ScoreReportStreamPage() {
  return (
    <Suspense fallback={
      <main className="flex flex-1 items-center justify-center">
        <Loader2Icon className="size-6 animate-spin" style={{ color: 'var(--muted)' }} />
      </main>
    }>
      <StreamContent />
    </Suspense>
  );
}
