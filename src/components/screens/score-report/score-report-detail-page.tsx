'use client';

import { useScoreReportByIdQuery } from '@/lib/api/score';
import type { ScoreReportDetails } from '@/lib/types/score-report';
import {
  ArrowLeftIcon,
  CalendarCheck,
  CheckCircle2Icon,
  CloudRain,
  Leaf,
  Loader2Icon,
  Map,
  Mountain,
  Shield,
  Thermometer,
  XCircleIcon
} from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';

const PropertyMap = dynamic(() => import('./property-map').then(m => m.PropertyMap), { ssr: false });

const RISK_COLORS: Record<string, string> = {
  compliant: '#3ddc84',
  attention: '#f5a623',
  nonCompliant: '#ff4d4d',
  critical: '#ff4d4d',
  low: '#3ddc84',
  moderate: '#f5a623',
  high: '#ff4d4d',
  veryHigh: '#ff4d4d',
  medium: '#f5a623'
};

const RISK_LABELS: Record<string, string> = {
  compliant: 'Compliant', attention: 'Attention', nonCompliant: 'Non-Compliant',
  critical: 'Critical', low: 'Low', moderate: 'Moderate', high: 'High', veryHigh: 'Very High', medium: 'Medium'
};

const RECOMMENDATION_LABELS: Record<string, { label: string; color: string }> = {
  approve:               { label: 'Approved',               color: '#3ddc84' },
  approveWithConditions: { label: 'Approved with Conditions', color: '#f5a623' },
  review:                { label: 'Under Review',            color: '#607068' },
  reject:                { label: 'Rejected',                color: '#ff4d4d' }
};

function ScoreBadge({ score, riskClass }: { score: number; riskClass: string }) {
  const color = RISK_COLORS[riskClass] ?? '#607068';
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl p-6 text-center"
      style={{ background: `${color}10`, border: `1px solid ${color}30` }}>
      <span className="text-5xl font-black tabular-nums" style={{ color }}>{score}</span>
      <span className="mt-1 text-xs font-semibold uppercase tracking-widest" style={{ color }}>/100</span>
      <span className="mt-2 text-xs font-medium" style={{ color: 'var(--muted)' }}>Total Score</span>
    </div>
  );
}

function SectionCard({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="card-sat rounded-2xl p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <Icon className="size-4 shrink-0" style={{ color: 'var(--green)' }} />
        <h2 className="font-bold">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function MetricRow({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b py-2" style={{ borderColor: 'var(--border)' }}>
      <span className="text-sm" style={{ color: 'var(--muted)' }}>{label}</span>
      <div className="text-right">
        <span className="text-sm font-semibold">{value}</span>
        {sub ? <span className="ml-1 text-xs" style={{ color: 'var(--muted)' }}>{sub}</span> : null}
      </div>
    </div>
  );
}

function RiskBadge({ riskClass }: { riskClass: string }) {
  const color = RISK_COLORS[riskClass] ?? '#607068';
  const label = RISK_LABELS[riskClass] ?? riskClass;
  return (
    <span className="rounded-full px-2.5 py-1 text-[11px] font-bold"
      style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}>
      {label}
    </span>
  );
}

function ReportContent({ data }: { data: ScoreReportDetails }) {
  const { property, score, layers, cropValidation, analysis } = data;
  const rec = RECOMMENDATION_LABELS[analysis.recommendation] ?? RECOMMENDATION_LABELS.review;

  const positions = (property.geometryPolygon as Array<[number, number]>)
    .filter((p): p is [number, number] => Array.isArray(p) && p.length === 2);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="card-sat rounded-2xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Score Report</p>
            <h1 className="mt-1 text-xl font-black">{property.city} / {property.state}</h1>
            <p className="mt-0.5 font-mono text-xs" style={{ color: 'var(--muted)' }}>{property.carCode}</p>
          </div>
          <span className="rounded-full px-3.5 py-1.5 text-sm font-bold"
            style={{ background: `${rec.color}15`, color: rec.color, border: `1px solid ${rec.color}30` }}>
            {rec.label}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Score */}
        <ScoreBadge score={score.total} riskClass={score.riskClass} />

        {/* Dimensions */}
        <div className="card-sat col-span-2 rounded-2xl p-5">
          <h2 className="mb-3 text-sm font-bold">Score by Dimension</h2>
          <div className="flex flex-col gap-2">
            {Object.entries(score.dimensions).map(([name, dim]) => {
              const labels: Record<string, string> = {
                vegetation: 'Vegetation', soil: 'Soil', climate: 'Climate',
                environmental: 'Environmental', landUse: 'Land Use',
                temperature: 'Temperature', topography: 'Topography', zarc: 'ZARC'
              };
              const pct = dim.pct;
              const color = pct >= 70 ? '#3ddc84' : pct >= 40 ? '#f5a623' : '#ff4d4d';
              return (
                <div key={name} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 text-xs" style={{ color: 'var(--muted)' }}>{labels[name] ?? name}</span>
                  <div className="flex-1 rounded-full" style={{ height: 6, background: 'var(--surface-2)' }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                  </div>
                  <span className="w-10 text-right text-xs font-semibold tabular-nums">{dim.score}/{dim.max}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Map */}
      {positions.length > 0 && (
        <div className="card-sat overflow-hidden rounded-2xl" style={{ height: 280 }}>
          <PropertyMap
            centroid={property.centroid}
            geometryPolygon={positions}
          />
        </div>
      )}

      {/* Property details */}
      <SectionCard title="Property" icon={Map}>
        <MetricRow label="Total area" value={`${property.totalAreaHa.toFixed(1)} ha`} />
        <MetricRow label="Fiscal modules" value={property.fiscalModules} />
        <MetricRow label="SICAR status" value={property.status} />
        <MetricRow label="Analysis condition" value={property.analysisCondition} />
        <MetricRow label="Registration date" value={property.registeredAt} />
      </SectionCard>

      {/* Vegetation */}
      <SectionCard title="Vegetation" icon={Leaf}>
        <MetricRow label="Current NDVI" value={layers.vegetation.ndvi.current.toFixed(3)} />
        <MetricRow label="Historical mean NDVI" value={layers.vegetation.ndvi.mean.toFixed(3)} />
        <MetricRow label="Trend" value={layers.vegetation.ndvi.trendClass} />
        <MetricRow label="NDVI classification" value={<RiskBadge riskClass={layers.vegetation.ndviClass} />} />
        <MetricRow label="Fire risk" value={<RiskBadge riskClass={layers.vegetation.fireRiskClass} />} />
        <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{layers.vegetation.summary}</p>
      </SectionCard>

      {/* Soil */}
      <SectionCard title="Soil" icon={Mountain}>
        <MetricRow label="pH (surface)" value={layers.soil.ph.surface.toFixed(1)} />
        <MetricRow label="pH class" value={<RiskBadge riskClass={layers.soil.ph.class} />} />
        <MetricRow label="Organic carbon" value={`${layers.soil.organicCarbon.surfaceGPerKg.toFixed(1)} g/kg`} />
        <MetricRow label="Texture" value={`${layers.soil.texture.class} · clay ${layers.soil.texture.clayPct.toFixed(0)}%`} />
        <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{layers.soil.summary}</p>
      </SectionCard>

      {/* Climate */}
      <SectionCard title="Climate" icon={CloudRain}>
        <MetricRow label="Mean annual precipitation" value={`${layers.climate.precipitation.meanAnnualMm.toFixed(0)} mm`} />
        <MetricRow label="Water deficit" value={<RiskBadge riskClass={layers.climate.waterDeficit.class} />} />
        <MetricRow label="Water balance" value={<RiskBadge riskClass={layers.climate.waterBalance.class} />} />
        <MetricRow label="Flood risk" value={`${layers.climate.floodRisk.floodAreaPct.toFixed(1)}%`} />
        <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{layers.climate.summary}</p>
      </SectionCard>

      {/* Environmental */}
      <SectionCard title="Environmental Compliance" icon={Shield}>
        <MetricRow label="Environmental risk" value={<RiskBadge riskClass={layers.environmental.riskClass} />} />
        <MetricRow label="IBAMA embargoes" value={String(layers.environmental.embargoes.ibama.activeCount)} />
        <MetricRow label="ICMBio embargoes" value={String(layers.environmental.embargoes.icmbio.activeCount)} />
        <MetricRow label="Net deforestation" value={`${layers.environmental.deforestation.netDeforestationHa.toFixed(1)} ha`} />
        {layers.environmental.flags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {layers.environmental.flags.map(f => (
              <span key={f} className="rounded-full px-2.5 py-1 text-[11px] font-medium"
                style={{ background: 'rgba(255,77,77,.1)', color: 'var(--danger)', border: '1px solid rgba(255,77,77,.2)' }}>
                {f}
              </span>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{layers.environmental.summary}</p>
      </SectionCard>

      {/* Temperature */}
      <SectionCard title="Temperature" icon={Thermometer}>
        <MetricRow label="Mean annual temp." value={`${layers.temperature.meanAnnualC.toFixed(1)} °C`} />
        <MetricRow label="Thermal class" value={layers.temperature.thermalClass} />
        <MetricRow label="Frost risk" value={<RiskBadge riskClass={layers.temperature.frostRiskClass} />} />
        <MetricRow label="Heat stress" value={<RiskBadge riskClass={layers.temperature.heatStressClass} />} />
        <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{layers.temperature.summary}</p>
      </SectionCard>

      {/* ZARC */}
      <SectionCard title="ZARC" icon={CalendarCheck}>
        <MetricRow label="Current season" value={layers.zarc.isPlantingSeason ? 'Within planting window' : 'Outside window'} />
        <MetricRow label="Proagro eligible" value={layers.zarc.proagroEligible ? 'Yes' : 'No'} />
        <MetricRow label="Suitable annual crops" value={layers.zarc.annualCulturesCount} />
        <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{layers.zarc.summary}</p>
      </SectionCard>

      {/* Crop validation */}
      <SectionCard title="Crop Validation" icon={CheckCircle2Icon}>
        <MetricRow label="Declared crop" value={`${cropValidation.declared.label} (${cropValidation.declared.plantedAreaHa} ha)`} />
        <MetricRow label="Observed crop" value={cropValidation.observed.dominantCropLabel} />
        <MetricRow label="Match" value={cropValidation.matchClass} />
        <MetricRow label="Plausible area" value={cropValidation.areaCheck.isPlausible ? 'Yes' : 'No'} />
        <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{cropValidation.matchDetail}</p>
      </SectionCard>

      {/* Opinion */}
      <div className="card-sat rounded-2xl p-5" style={{ borderColor: `${rec.color}30` }}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-bold">Final Opinion</h2>
          <span className="rounded-full px-3 py-1 text-xs font-bold"
            style={{ background: `${rec.color}15`, color: rec.color, border: `1px solid ${rec.color}30` }}>
            {rec.label}
          </span>
        </div>
        <p className="mb-4 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{analysis.summary}</p>

        {analysis.strengths.length > 0 && (
          <div className="mb-3">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: '#3ddc84' }}>Strengths</p>
            <ul className="flex flex-col gap-1">
              {analysis.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--fg-2)' }}>
                  <CheckCircle2Icon className="mt-0.5 size-3.5 shrink-0" style={{ color: '#3ddc84' }} />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {analysis.risks.length > 0 && (
          <div className="mb-3">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: '#ff4d4d' }}>Risks</p>
            <ul className="flex flex-col gap-1">
              {analysis.risks.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--fg-2)' }}>
                  <XCircleIcon className="mt-0.5 size-3.5 shrink-0" style={{ color: '#ff4d4d' }} />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        )}

        {analysis.conditions.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: '#f5a623' }}>Conditions</p>
            <ul className="flex flex-col gap-1">
              {analysis.conditions.map((c, i) => (
                <li key={i} className="text-xs" style={{ color: 'var(--fg-2)' }}>· {c}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export function ScoreReportDetailPage({ id }: { id: string }) {
  const { data, isLoading, isError } = useScoreReportByIdQuery(id);

  return (
    <main className="flex flex-1 flex-col p-8">
      <div className="mb-6">
        <Link href="/app/reports"
          className="mb-4 inline-flex items-center gap-2 text-sm transition-colors hover:text-white"
          style={{ color: 'var(--muted)' }}>
          <ArrowLeftIcon className="size-4" /> Reports
        </Link>
      </div>

      <div className="mx-auto w-full max-w-3xl">
        {isLoading && (
          <div className="flex items-center justify-center py-24">
            <Loader2Icon className="size-8 animate-spin" style={{ color: 'var(--muted)' }} />
          </div>
        )}
        {isError && (
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <XCircleIcon className="size-10" style={{ color: 'var(--danger)' }} />
            <p style={{ color: 'var(--muted)' }}>Report not found.</p>
            <Link href="/app/reports"
              className="rounded-xl px-5 py-2.5 text-sm font-bold"
              style={{ background: 'var(--surface-2)', color: 'var(--fg)', border: '1px solid var(--border)' }}>
              View reports
            </Link>
          </div>
        )}
        {data && <ReportContent data={data} />}
      </div>
    </main>
  );
}
