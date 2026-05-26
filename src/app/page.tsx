import {
  Activity,
  ArrowRight,
  BarChart3,
  Beaker,
  Bug,
  CalendarDays,
  CloudRain,
  Code,
  DollarSign,
  Droplets,
  FileText,
  Flame,
  FlaskConical,
  Globe,
  Grid3x3,
  Layers as LayersIcon,
  LeafIcon,
  MapPin,
  Mountain,
  Package,
  Route,
  Satellite,
  ScanLine,
  Search,
  Shield,
  ShieldCheck,
  Sprout,
  Thermometer,
  TrendingDown,
  Truck,
  Warehouse,
  Wheat,
  Wind,
  Zap,
} from 'lucide-react';

const dataLayers = [
  { band: 'ndvi',    icon: <Satellite    className="size-4" />, title: 'Satellite Vegetation',        description: 'NDVI/EVI time series since 2015. Trend, consistency, crop health.' },
  { band: 'default', icon: <Mountain     className="size-4" />, title: 'Soil & Suitability',          description: 'pH, CEC, clay, organic matter, effective depth, water retention.' },
  { band: 'water',   icon: <CloudRain    className="size-4" />, title: 'Climate Patterns',            description: 'Precipitation, water deficit, extreme events, seasonal forecast.' },
  { band: 'ndvi',    icon: <MapPin       className="size-4" />, title: 'Land Use & Classification',   description: 'Current use, recent conversion, agricultural vs. native ratio.' },
  { band: 'default', icon: <BarChart3    className="size-4" />, title: 'Observed Productivity',       description: 'Historical performance, area stability, regional benchmark.' },
  { band: 'ndvi',    icon: <ShieldCheck  className="size-4" />, title: 'Environmental Compliance',    description: 'TAX ID, APP, Legal Reserve, IBAMA embargoes, PRA adherence.' },
  { band: 'default', icon: <Truck        className="size-4" />, title: 'Logistics Viability',         description: 'Distance to warehouses, highway access, grain flow costs.' },
  { band: 'default', icon: <FileText     className="size-4" />, title: 'Land Registry Data',          description: 'INCRA fiscal module, property classification, TAX ID data.' },
  { band: 'water',   icon: <Droplets     className="size-4" />, title: 'Hydrography',                 description: 'Water availability, water bodies, flood zones, water rights.' },
  { band: 'default', icon: <Grid3x3      className="size-4" />, title: 'Area Fragmentation',          description: 'Field size and shape analysis and operational impact.' },
  { band: 'default', icon: <Route        className="size-4" />, title: 'Internal Infrastructure',     description: 'Roads, energy access, installed irrigation systems.' },
  { band: 'default', icon: <Zap          className="size-4" />, title: 'Energy & Electrification',    description: 'Power for pumping, drying, and field operations.' },
  { band: 'default', icon: <TrendingDown className="size-4" />, title: 'Topography & Relief',         description: 'Slope, altitude, solar orientation, erosion risk.' },
  { band: 'default', icon: <FlaskConical className="size-4" />, title: 'Detailed Soil Chemistry',     description: 'Micronutrients (Zn, B, Cu), base saturation, toxic aluminum.' },
  { band: 'thermal', icon: <Thermometer  className="size-4" />, title: 'Temperature & Thermal Range', description: 'Averages, extremes, and impact on crop development.' },
  { band: 'default', icon: <Wind         className="size-4" />, title: 'Wind',                        description: 'Speed, gusts, evapotranspiration and stress impact.' },
  { band: 'ndvi',    icon: <Wheat        className="size-4" />, title: 'Agricultural Zoning (ZARC)',  description: 'Crop suitability relative to climate risk by region.' },
  { band: 'sar',     icon: <ScanLine     className="size-4" />, title: 'Advanced Spectral Indices',   description: 'NDWI (moisture), SAVI (bare soil), EVI (dense vegetation).' },
  { band: 'default', icon: <LayersIcon   className="size-4" />, title: 'Soil Compaction',             description: 'Restrictive layers, root impedance, infiltration.' },
  { band: 'water',   icon: <Beaker       className="size-4" />, title: 'Water Balance',               description: 'Water input vs loss, evapotranspiration, drought stress.' },
  { band: 'ndvi',    icon: <Sprout       className="size-4" />, title: 'Crop Phenological Stage',     description: 'Vegetative, flowering, and maturation phase detection.' },
  { band: 'thermal', icon: <Bug          className="size-4" />, title: 'Phytosanitary Risk',          description: 'Pest and disease probability based on climate and history.' },
  { band: 'default', icon: <CalendarDays className="size-4" />, title: 'Management History',          description: 'Fertilization, liming, crop rotation, adopted practices.' },
  { band: 'thermal', icon: <Flame        className="size-4" />, title: 'Fire History',                description: 'Fire occurrence and its impact on productivity and soil.' },
  { band: 'default', icon: <DollarSign   className="size-4" />, title: 'Estimated Production Costs',  description: 'Based on region, crop type, and logistics.' },
  { band: 'default', icon: <Warehouse    className="size-4" />, title: 'Storage Capacity',            description: 'Proximity and availability of silos and warehouses.' },
  { band: 'default', icon: <Globe        className="size-4" />, title: 'Regional Indices',            description: 'Regional average productivity and economic history.' },
  { band: 'default', icon: <Activity     className="size-4" />, title: 'Productive Volatility',       description: 'Year-over-year oscillation and structural risk.' },
  { band: 'sar',     icon: <Search       className="size-4" />, title: 'Data Coherence',              description: 'Declared info vs. satellite observation — verified.' }
];

const tickerItems = [
  'Satellite Vegetation', 'Soil · pH · CTC · Clay', 'Climate Patterns',
  'Land Use & Crop Classification', 'Productivity · Historical Performance',
  'Environmental Compliance', 'Logistics Viability', 'Land Registry',
  'Hydrography', 'Infrastructure · Roads · Energy · Irrigation',
  'Topography & Relief', 'Detailed Soil Chemistry', 'Temperature & Thermal Range',
  'Climate Risk by Region', 'Advanced Spectral Indices · NDWI · SAVI · EVI',
  'Crop Phenological Stage', 'Phytosanitary Risk', 'Fire History',
  'Water Balance', 'Production Cost Estimates', 'Storage Capacity',
  'Regional Productivity Indices', 'Productive Volatility', 'Data Coherence · Declared vs Satellite'
];

const bandIconStyle: Record<string, { bg: string; color: string }> = {
  ndvi:    { bg: 'rgba(61,220,132,.12)',   color: '#3ddc84' },
  thermal: { bg: 'rgba(245,166,35,.1)',    color: '#f5a623' },
  water:   { bg: 'rgba(0,180,216,.1)',     color: '#00b4d8' },
  sar:     { bg: 'rgba(168,85,247,.1)',    color: '#a855f7' },
  default: { bg: 'rgba(139,154,144,.08)', color: '#8b9a90' }
};

const bandLabel: Record<string, { label: string; cls: string }> = {
  ndvi:    { label: 'NDVI',    cls: 'band-ndvi'    },
  thermal: { label: 'THERMAL', cls: 'band-thermal' },
  water:   { label: 'WATER',   cls: 'band-water'   },
  sar:     { label: 'SAR',     cls: 'band-sar'      },
  default: { label: '',         cls: ''              }
};

function OrbitalRings({ size = 320, className = '' }: { size?: number; className?: string }) {
  return (
    <div className={`pointer-events-none absolute ${className}`} style={{ width: size, height: size }}>
      <div className="orbital orbital-border absolute inset-0" />
      <div className="orbital orbital-border absolute" style={{ inset: '14%', opacity: 0.7 }} />
      <div className="orbital orbital-border absolute" style={{ inset: '28%', opacity: 0.5 }} />
      <div className="orbital orbital-pulse absolute inset-0" />
      <div className="orbital orbital-pulse absolute inset-0" style={{ animationDelay: '1.2s' }} />
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col" style={{ background: 'var(--bg)', color: 'var(--fg)' }}>

      {/* HEADER */}
      <header className="sticky top-0 z-50 px-6 py-3 backdrop-blur-md"
        style={{ borderBottom: '1px solid var(--border)', background: 'rgba(4,8,11,.88)' }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="animate-fade-in flex items-center gap-2.5">
            <img src="/credicrops.png" alt="Credicrops" className="size-8 rounded-md object-contain" />
            <span className="text-sm font-bold tracking-tight">Credicrops</span>
          </div>

          <nav className="animate-fade-in hidden items-center gap-6 sm:flex" style={{ animationDelay: '100ms' }}>
            {[
              ['#product','Product'],
              ['#data-layers','Data Layers'],
              ['/docs/api','API Docs'],
            ].map(([href,label]) => (
              <a key={href} href={href}
                className="text-xs font-semibold transition-colors hover:text-white"
                style={{ color: 'var(--muted)' }}>
                {label}
              </a>
            ))}
          </nav>

          <div className="animate-fade-in hidden sm:flex items-center gap-2" style={{ animationDelay: '150ms' }}>
            <a href="/docs/api"
              className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-bold transition-all hover:opacity-80"
              style={{ background: 'rgba(0,196,239,.08)', border: '1px solid rgba(0,196,239,.2)', color: '#00c4ef' }}>
              <Code className="size-3" />
              API docs
            </a>
            <a href="/app"
              className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-bold transition-all hover:opacity-80"
              style={{ background: 'rgba(61,220,132,.12)', border: '1px solid rgba(61,220,132,.3)', color: '#3ddc84' }}>
              <LeafIcon className="size-3" />
              Access platform
            </a>
          </div>
        </div>
      </header>

      {/* TICKER */}
      <div className="py-3.5" style={{ borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,.4)' }}>
        <div className="ticker-wrap">
          <div className="ticker-track animate-ticker">
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <span key={i} className="mx-8 inline-flex items-center gap-2.5 whitespace-nowrap text-[10px] font-bold tracking-widest uppercase" style={{ color: 'var(--muted)' }}>
                <span className="size-1 rounded-full" style={{ background: 'rgba(61,220,132,.5)' }} />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <main className="flex flex-1 flex-col">
        {/* HERO */}
        <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-16">
          <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 rounded-full opacity-20"
            style={{ width: 900, height: 500, background: 'radial-gradient(ellipse, rgba(61,220,132,.35), transparent 65%)' }} />
          <div className="pointer-events-none absolute top-1/2 -right-40 rounded-full opacity-10"
            style={{ width: 600, height: 600, background: 'radial-gradient(circle, rgba(0,212,255,.4), transparent 65%)' }} />
          <OrbitalRings size={560} className="-top-20 -right-28 opacity-20" />

          <div className="relative z-10 mx-auto max-w-5xl flex flex-col items-center text-center">
            <h1 className="animate-fade-up mb-5 text-5xl font-black leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl" style={{ animationDelay: '120ms' }}>
              The <span className="text-gradient-earth">data infrastructure</span><br />
              that transforms land into <span className="text-gradient-green">decision-making.</span>
            </h1>

            <p className="animate-fade-up mb-7 max-w-2xl text-lg leading-relaxed" style={{ color: 'var(--muted)', animationDelay: '220ms' }}>
              We organize, standardize, and connect agronomic, geospatial, environmental, legal, and production data into a single infrastructure — creating a reliable digital representation of each rural property.
            </p>

            <div className="animate-fade-up flex flex-wrap items-center justify-center gap-4 mb-8" style={{ animationDelay: '320ms' }}>
              <a href="/app"
                className="animate-glow-pulse inline-flex items-center gap-2.5 rounded-xl px-8 py-4 text-sm font-black uppercase tracking-wider transition-all hover:opacity-90 hover:-translate-y-0.5"
                style={{ background: 'var(--green)', color: '#000', boxShadow: '0 0 36px rgba(61,220,132,.35)' }}>
                Access platform <ArrowRight className="size-4" />
              </a>
              <a href="#product"
                className="inline-flex items-center gap-2.5 rounded-xl px-8 py-4 text-sm font-black uppercase tracking-wider transition-all hover:opacity-90 hover:-translate-y-0.5"
                style={{ background: 'rgba(255,255,255,.05)', border: '1px solid var(--border-hi)', color: 'var(--fg)' }}>
                See our solutions
              </a>
            </div>

            <div className="animate-fade-up flex flex-wrap items-center justify-center gap-8 mt-6" style={{ animationDelay: '420ms' }}>
              {[{ n: '29', label: 'data layers' }, { n: '20+', label: 'integrated sources' }, { n: '<2s', label: 'avg response time' }].map(s => (
                <div key={s.label} className="flex flex-col items-center gap-0.5">
                  <span className="text-2xl font-black tabular-nums" style={{ color: 'var(--fg)' }}>{s.n}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRODUCT */}
        <section id="product" className="px-6 py-28" style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
          <div className="mx-auto max-w-5xl">
            <div className="mt-12">
              <div>
                <span className="mb-5 inline-block text-[10px] font-bold tracking-widest uppercase" style={{ color: 'var(--cyan)' }}>How it works</span>
                <h2 className="mb-3 text-3xl font-black tracking-tight sm:text-4xl">
                  Not just aggregation.<br /><span className="text-gradient-green">Intelligence pipeline.</span>
                </h2>
                <p className="mb-12 max-w-2xl text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Raw data from satellites, climate stations, land registries, and environmental records — ingested, unified, cross-validated, and enriched into a single, verified representation of every rural property.
                </p>

                {/* MOBILE: fluxo vertical linear */}
                <div className="flex flex-col sm:hidden">
                  {([
                    { color:'#8b9a90', label:'Collect',   n:'01', icon:<Satellite className="size-4"/>, b:'Satellite, climate, soil, land registry, environmental records — 20+ sources.' },
                    { color:'#e8a020', label:'Normalize', n:'02', icon:<Package   className="size-4"/>, b:'Every source unified into a single schema. Consistent, comparable, machine-readable.' },
                    { color:'#00c4ef', label:'Correlate', n:'03', icon:<Activity  className="size-4"/>, b:'Cross-signals across domains: satellite vs declared, climate vs productivity.' },
                    { color:'#b06ef3', label:'Enrich',    n:'04', icon:<Zap       className="size-4"/>, b:'Derived insights: risk scores, coherence flags, productivity benchmarks.' },
                  ] as const).map((s, i, arr) => (
                    <div key={s.n} className="flex gap-4">
                      {/* left rail */}
                      <div className="flex flex-col items-center">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full"
                          style={{ background:`${s.color}15`, border:`1.5px solid ${s.color}50` }}>
                          <span style={{ color:s.color }}>{s.icon}</span>
                        </div>
                        {i < arr.length - 1 && (
                          <div className="mt-1 w-px flex-1" style={{ background:`linear-gradient(to bottom, ${s.color}50, ${arr[i+1].color}30)`, minHeight:32 }} />
                        )}
                      </div>
                      {/* content */}
                      <div className="pb-6 pt-1">
                        <p className="mb-0.5 text-[9px] font-black tracking-widest" style={{ color:'rgba(255,255,255,.18)' }}>{s.n}</p>
                        <h3 className="mb-1 text-xs font-black uppercase tracking-wider" style={{ color:s.color }}>{s.label}</h3>
                        <p className="text-[12px] leading-relaxed" style={{ color:'var(--muted)' }}>{s.b}</p>
                      </div>
                    </div>
                  ))}

                  {/* stem → Credicrops */}
                  <div className="flex gap-4">
                    <div className="flex w-9 flex-col items-center">
                      <div className="w-px flex-1" style={{ background:'linear-gradient(to bottom, rgba(176,110,243,.3), rgba(61,220,132,.5))', minHeight:24 }} />
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full"
                        style={{ background:'rgba(61,220,132,.12)', border:'1.5px solid rgba(61,220,132,.4)' }}>
                        <img src="/credicrops.png" alt="Credicrops" className="size-5 object-contain" />
                      </div>
                      <div className="w-px" style={{ height:20, background:'rgba(61,220,132,.35)' }} />
                    </div>
                    <div className="flex flex-col justify-center pt-8 pb-0">
                      <p className="text-sm font-black tracking-wider" style={{ color:'#3ddc84' }}>Credicrops</p>
                      <p className="text-[10px]" style={{ color:'var(--muted)' }}>Verified · Normalized · Enriched · Decision-ready</p>
                    </div>
                  </div>

                  {/* outputs mobile */}
                  <div className="flex gap-4">
                    <div className="flex w-9 shrink-0 flex-col items-center">
                      <div className="w-px flex-1" style={{ background:'rgba(0,196,239,.3)', minHeight:16 }} />
                    </div>
                    <div className="flex flex-col gap-3 pb-0 pt-0 w-full">
                      <div className="flex flex-col gap-3 rounded-2xl p-5"
                        style={{ background:'rgba(0,196,239,.06)', border:'1px solid rgba(0,196,239,.18)', borderLeft:'3px solid rgba(0,196,239,.5)' }}>
                        <div className="flex items-center gap-2">
                          <Code className="size-4 shrink-0" style={{ color:'#00c4ef' }} />
                          <span className="text-xs font-black uppercase tracking-wider" style={{ color:'#e6ece6' }}>API · Data Access</span>
                        </div>
                        <p className="text-[11px] leading-relaxed" style={{ color:'var(--muted)' }}>Raw access to normalized and enriched data for agritechs, banks, insurers, and supply chain companies.</p>
                        <div className="flex flex-wrap gap-1.5">
                          {['REST API','Webhooks','Batch Export'].map(t => (
                            <span key={t} className="rounded px-2 py-0.5 text-[9px] font-bold" style={{ background:'rgba(0,196,239,.1)', color:'#00c4ef' }}>{t}</span>
                          ))}
                        </div>
                        <a href="/docs/api" className="inline-flex items-center gap-1.5 self-start text-[10px] font-black uppercase tracking-wider" style={{ color:'#00c4ef' }}>
                          View API docs <ArrowRight className="size-3" />
                        </a>
                      </div>
                      <div className="flex flex-col gap-3 rounded-2xl p-5"
                        style={{ background:'rgba(232,160,32,.06)', border:'1px solid rgba(232,160,32,.18)', borderLeft:'3px solid rgba(232,160,32,.5)' }}>
                        <div className="flex items-center gap-2">
                          <Shield className="size-4 shrink-0" style={{ color:'#e8a020' }} />
                          <span className="text-xs font-black uppercase tracking-wider" style={{ color:'#e6ece6' }}>Solutions</span>
                        </div>
                        <p className="text-[11px] leading-relaxed" style={{ color:'var(--muted)' }}>Pre-built intelligence products — Credit Risk, Property Report, Insurance Pricing.</p>
                        <a href="/app" className="inline-flex items-center gap-1.5 self-start text-[10px] font-black uppercase tracking-wider" style={{ color:'#3ddc84' }}>
                          Access platform <ArrowRight className="size-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* DESKTOP: fluxo horizontal + fork central */}
                <div className="hidden sm:block">
                  {/* steps em linha */}
                  <div className="relative flex items-start">
                    {/* trilho horizontal atrás dos nós */}
                    <div className="pointer-events-none absolute top-[18px] left-[18px] right-[18px] h-px"
                      style={{ background:'linear-gradient(90deg, #8b9a90 0%, #e8a020 33%, #00c4ef 66%, #b06ef3 100%)', opacity:.2 }} />

                    {([
                      { color:'#8b9a90', label:'Collect',   n:'01', icon:<Satellite className="size-5"/>, b:'Satellite, climate, soil, land registry, environmental records — 20+ sources.' },
                      { color:'#e8a020', label:'Normalize', n:'02', icon:<Package   className="size-5"/>, b:'Every source unified into a single schema. Consistent, comparable, machine-readable.' },
                      { color:'#00c4ef', label:'Correlate', n:'03', icon:<Activity  className="size-5"/>, b:'Cross-signals across domains: satellite vs declared, climate vs productivity.' },
                      { color:'#b06ef3', label:'Enrich',    n:'04', icon:<Zap       className="size-5"/>, b:'Derived insights: risk scores, coherence flags, productivity benchmarks.' },
                    ] as const).map((s, i, arr) => (
                      <div key={s.n} className="relative flex flex-1 flex-col gap-4">
                        <div className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full"
                          style={{ background:`${s.color}15`, border:`1.5px solid ${s.color}50`, boxShadow:`0 0 12px ${s.color}20` }}>
                          <span style={{ color:s.color }}>{s.icon}</span>
                        </div>
                        {i < arr.length - 1 && (
                          <svg className="absolute top-[10px] left-[38px] z-20" width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <path d="M3 8h10M9 4l4 4-4 4" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                        <div className="pr-8">
                          <p className="mb-0.5 text-[9px] font-black tracking-widest" style={{ color:'rgba(255,255,255,.18)' }}>{s.n}</p>
                          <h3 className="mb-1.5 text-xs font-black uppercase tracking-wider" style={{ color:s.color }}>{s.label}</h3>
                          <p className="text-[11px] leading-relaxed" style={{ color:'var(--muted)' }}>{s.b}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* stem + Credicrops + fork SVG + cards */}
                  <div className="mt-8 flex flex-col items-center">
                    <div className="h-8 w-px" style={{ background:'linear-gradient(to bottom, rgba(176,110,243,.35), rgba(61,220,132,.5))' }} />

                    <div className="flex items-center gap-3 rounded-2xl px-6 py-3.5"
                      style={{ background:'rgba(61,220,132,.08)', border:'1.5px solid rgba(61,220,132,.3)', boxShadow:'0 0 24px rgba(61,220,132,.08)' }}>
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-xl" style={{ background:'rgba(61,220,132,.15)' }}>
                        <img src="/credicrops.png" alt="Credicrops" className="size-5 object-contain" />
                      </div>
                      <div>
                        <p className="text-sm font-black tracking-wider" style={{ color:'#3ddc84' }}>Credicrops</p>
                        <p className="text-[10px]" style={{ color:'var(--muted)' }}>Verified · Normalized · Enriched · Decision-ready</p>
                      </div>
                    </div>

                    {/* fork SVG */}
                    <svg className="w-full max-w-2xl" height="40" viewBox="0 0 600 40" preserveAspectRatio="none" fill="none">
                      <line x1="300" y1="0"  x2="300" y2="16" stroke="rgba(61,220,132,0.4)"   strokeWidth="1.5"/>
                      <line x1="150" y1="16" x2="450" y2="16" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5"/>
                      <line x1="150" y1="16" x2="150" y2="37" stroke="rgba(0,196,239,0.5)"    strokeWidth="1.5"/>
                      <line x1="450" y1="16" x2="450" y2="37" stroke="rgba(232,160,32,0.5)"   strokeWidth="1.5"/>
                      <circle cx="150" cy="38" r="3" fill="#00c4ef" fillOpacity="0.85"/>
                      <circle cx="450" cy="38" r="3" fill="#e8a020" fillOpacity="0.85"/>
                    </svg>

                    <div className="grid w-full max-w-2xl grid-cols-2 gap-4">
                      <div className="flex flex-col gap-4 rounded-2xl p-7"
                        style={{ background:'rgba(0,196,239,.06)', border:'1px solid rgba(0,196,239,.18)' }}>
                        <div className="flex items-center gap-3">
                          <Code className="size-5 shrink-0" style={{ color:'#00c4ef' }} />
                          <span className="text-sm font-black uppercase tracking-wider" style={{ color:'#e6ece6' }}>API · Data Access</span>
                        </div>
                        <p className="text-[12px] leading-relaxed" style={{ color:'var(--muted)' }}>
                          Raw access to normalized and enriched data. Agritechs, banks, insurers, and supply chain companies query any property and build their own products on top of our infrastructure.
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {['REST API','Webhooks','Batch Export','Property Score'].map(t => (
                            <span key={t} className="rounded-md px-2.5 py-1 text-[10px] font-bold" style={{ background:'rgba(0,196,239,.1)', color:'#00c4ef' }}>{t}</span>
                          ))}
                        </div>
                        <a href="/docs/api"
                          className="mt-auto inline-flex items-center gap-2 self-start rounded-lg px-4 py-2.5 text-[11px] font-black uppercase tracking-wider transition-all hover:opacity-80"
                          style={{ background:'rgba(0,196,239,.12)', border:'1px solid rgba(0,196,239,.3)', color:'#00c4ef' }}>
                          View API docs <ArrowRight className="size-3.5" />
                        </a>
                      </div>

                      <div className="flex flex-col gap-4 rounded-2xl p-7"
                        style={{ background:'rgba(232,160,32,.06)', border:'1px solid rgba(232,160,32,.18)' }}>
                        <div className="flex items-center gap-3">
                          <Shield className="size-5 shrink-0" style={{ color:'#e8a020' }} />
                          <span className="text-sm font-black uppercase tracking-wider" style={{ color:'#e6ece6' }}>Solutions · Vertical Products</span>
                        </div>
                        <p className="text-[12px] leading-relaxed" style={{ color:'var(--muted)' }}>
                          Pre-built intelligence products for specific use cases — powered by the same pipeline. No integration effort required.
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {['Credit Risk','Property Report','Environmental Score','Monitoring'].map(t => (
                            <span key={t} className="rounded-md px-2.5 py-1 text-[10px] font-bold" style={{ background:'rgba(232,160,32,.1)', color:'#e8a020' }}>{t}</span>
                          ))}
                        </div>
                        <a href="/app"
                          className="mt-auto inline-flex items-center gap-2 self-start rounded-lg px-4 py-2.5 text-[11px] font-black uppercase tracking-wider transition-all hover:opacity-80"
                          style={{ background:'rgba(61,220,132,.12)', border:'1px solid rgba(61,220,132,.3)', color:'#3ddc84' }}>
                          <LeafIcon className="size-3.5" /> Access platform <ArrowRight className="size-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DATA LAYERS */}
        <section id="data-layers" className="px-6 py-24" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="mx-auto max-w-6xl">
            <div className="animate-fade-up mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="mb-2 inline-block text-[10px] font-bold tracking-widest uppercase" style={{ color: 'var(--cyan)' }}>Multi-spectral coverage</span>
                <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                  20+ layers of<br /><span className="text-gradient-earth">territorial intelligence</span>
                </h2>
              </div>
              <div className="flex flex-wrap gap-2 sm:justify-end">
                {[{ l: 'NDVI', c: 'band-ndvi' }, { l: 'THERMAL', c: 'band-thermal' }, { l: 'WATER', c: 'band-water' }, { l: 'SAR', c: 'band-sar' }].map(b => (
                  <span key={b.l} className={`rounded px-2.5 py-1 text-[9px] font-black tracking-widest uppercase border ${b.c}`}>{b.l}</span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {dataLayers.map((layer, i) => {
                const band = bandLabel[layer.band] ?? { label: '', cls: '' };
                const style = bandIconStyle[layer.band] ?? bandIconStyle.default;
                return (
                  <div key={layer.title}
                    className="card-sat animate-scale-in group flex items-start gap-3.5 rounded-xl p-4"
                    style={{ animationDelay: `${Math.min(i * 25, 500)}ms` }}>
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200 group-hover:scale-110"
                      style={{ background: style.bg, color: style.color }}>
                      {layer.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="mb-1 flex items-center gap-2">
                        <h3 className="text-xs font-bold leading-tight">{layer.title}</h3>
                        {band.label && (
                          <span className={`shrink-0 rounded px-1.5 py-0.5 text-[8px] font-black tracking-widest border ${band.cls}`}>{band.label}</span>
                        )}
                      </div>
                      <p className="text-[11px] leading-relaxed" style={{ color: 'var(--muted)' }}>{layer.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden px-6 py-32" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="pointer-events-none absolute inset-0 terrain-grid opacity-20" />
          <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(61,220,132,.06), transparent 70%)' }} />
          <OrbitalRings size={600} className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10" />

          <div className="animate-fade-up relative z-10 mx-auto max-w-2xl text-center">
            <span className="mb-5 inline-block text-[10px] font-bold tracking-widest uppercase" style={{ color: 'var(--green)' }}>Platform available</span>
            <h2 className="mb-5 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
              Generate agricultural<br />risk reports in<br />
              <span className="text-gradient-earth">seconds.</span>
            </h2>
            <p className="mb-10 text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
              Access the platform, enter the Tax ID code of a rural property, the crop type and planted area — and receive a complete report with soil, climate, vegetation, and environmental compliance analysis.
            </p>
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <a href="/app"
                className="animate-glow-pulse inline-flex items-center gap-2.5 rounded-xl px-7 py-4 text-sm font-black uppercase tracking-wider transition-all hover:opacity-90 hover:-translate-y-0.5"
                style={{ background: 'var(--green)', color: '#000', boxShadow: '0 0 40px rgba(61,220,132,.35)' }}>
                Access platform <ArrowRight className="size-4" />
              </a>
              <a href="mailto:crysthianzanote@gmail.com"
                className="inline-flex items-center gap-2.5 rounded-xl px-7 py-4 text-sm font-black uppercase tracking-wider transition-all hover:opacity-90 hover:-translate-y-0.5"
                style={{ background: 'rgba(255,255,255,.05)', border: '1px solid var(--border-hi)', color: 'var(--fg)' }}>
                Contact
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-6 py-8" style={{ borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,.5)' }}>
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row text-[11px]" style={{ color: 'var(--muted)' }}>
          <div className="flex items-center gap-3">
            <img src="/credicrops.png" alt="Credicrops" className="size-6 rounded object-contain" />
            <span className="font-bold" style={{ color: 'var(--fg)' }}>Credicrops</span>
            <span>·</span>
            <span>&copy; 2025. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 font-semibold uppercase tracking-wider">
            <a href="#data-layers" className="transition-colors hover:text-white">Data Layers</a>
            <a href="/app"         className="transition-colors hover:text-white">Platform</a>
            <a href="mailto:crysthianzanote@gmail.com" className="transition-colors hover:text-white">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
