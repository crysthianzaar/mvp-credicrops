import {
  BarChart2Icon,
  ClipboardListIcon,
  ArrowRightIcon,
  TrendingUpIcon,
  ShieldCheckIcon,
  SatelliteIcon,
} from 'lucide-react';
import Link from 'next/link';

const STATS = [
  { value: '29', label: 'Data layers' },
  { value: '20+', label: 'Integrated sources' },
  { value: '<2s', label: 'Avg. response' },
];

const CAPABILITIES = [
  { icon: SatelliteIcon,    color: '#3ddc84', label: 'Satellite vegetation analysis' },
  { icon: ShieldCheckIcon,  color: '#00d4ff', label: 'Environmental compliance check' },
  { icon: TrendingUpIcon,   color: '#f5a623', label: 'Productivity & risk scoring' },
];

export default function AppHomePage() {
  return (
    <main className="flex flex-1 flex-col">

      {/* Hero strip */}
      <section className="relative overflow-hidden border-b px-8 py-12"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        {/* subtle grid */}
        <div className="pointer-events-none absolute inset-0 terrain-grid opacity-30" />
        {/* green glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(61,220,132,.08) 0%, transparent 70%)' }} />

        <div className="relative">
          <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-widest"
            style={{ color: 'var(--green)' }}>
            Credicrops · Agricultural Intelligence
          </span>
          <h1 className="mb-2 text-3xl font-black tracking-tight">
            Welcome to the platform
          </h1>
          <p className="max-w-md text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Generate complete risk reports for rural properties using satellite,
            climate, soil, and environmental data — in seconds.
          </p>

          {/* stats row */}
          <div className="mt-6 flex flex-wrap gap-6">
            {STATS.map(s => (
              <div key={s.label}>
                <p className="text-xl font-black tabular-nums" style={{ color: 'var(--fg)' }}>{s.value}</p>
                <p className="text-[11px] font-medium" style={{ color: 'var(--muted)' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main actions */}
      <section className="flex flex-1 flex-col gap-8 px-8 py-10">

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr]">

          {/* Primary CTA — New Report */}
          <Link href="/app/score-report/new"
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1"
            style={{
              background: 'linear-gradient(135deg, rgba(61,220,132,.1) 0%, rgba(61,220,132,.04) 100%)',
              border: '1px solid rgba(61,220,132,.25)',
              boxShadow: '0 0 0 0 rgba(61,220,132,0)',
            }}>
            {/* background shine on hover */}
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: 'radial-gradient(ellipse 60% 50% at 80% 20%, rgba(61,220,132,.1), transparent 70%)' }} />

            <div className="mb-8 flex items-start justify-between">
              <div className="flex size-11 items-center justify-center rounded-xl"
                style={{ background: 'rgba(61,220,132,.15)', border: '1px solid rgba(61,220,132,.3)' }}>
                <BarChart2Icon className="size-5" style={{ color: 'var(--green)' }} />
              </div>
              <ArrowRightIcon className="size-4 translate-x-0 opacity-0 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100"
                style={{ color: 'var(--green)' }} />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--green)' }}>
                Primary action
              </p>
              <h2 className="mb-1.5 text-lg font-black tracking-tight">New Score Report</h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                Enter a Tax ID code, draw a property boundary, or use coordinates to
                generate a full agronomic risk analysis.
              </p>
            </div>
          </Link>

          {/* Secondary — Reports */}
          <Link href="/app/reports"
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1"
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
            }}>
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: 'radial-gradient(ellipse 60% 50% at 80% 20%, rgba(0,212,255,.06), transparent 70%)' }} />

            <div className="mb-8 flex items-start justify-between">
              <div className="flex size-11 items-center justify-center rounded-xl"
                style={{ background: 'rgba(0,212,255,.08)', border: '1px solid rgba(0,212,255,.18)' }}>
                <ClipboardListIcon className="size-5" style={{ color: 'var(--cyan)' }} />
              </div>
              <ArrowRightIcon className="size-4 translate-x-0 opacity-0 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100"
                style={{ color: 'var(--cyan)' }} />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--cyan)' }}>
                History
              </p>
              <h2 className="mb-1.5 text-lg font-black tracking-tight">Reports</h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                Browse, search, and revisit all previously generated score reports.
              </p>
            </div>
          </Link>
        </div>

        {/* What's inside a report */}
        <div className="rounded-2xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="mb-4 text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
            What each report includes
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
            {CAPABILITIES.map(({ icon: Icon, color, label }) => (
              <div key={label} className="flex items-center gap-2.5">
                <div className="flex size-7 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: `${color}12`, border: `1px solid ${color}25` }}>
                  <Icon className="size-3.5" style={{ color }} />
                </div>
                <span className="text-xs font-medium" style={{ color: 'var(--fg-2)' }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

      </section>
    </main>
  );
}
