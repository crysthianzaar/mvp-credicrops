import { NextResponse, type NextRequest } from 'next/server';

const API_URL = process.env.API_URL ?? 'http://localhost:3000';

const HOP_BY_HOP_REQUEST = new Set([
  'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
  'te', 'trailer', 'transfer-encoding', 'upgrade', 'host',
  'content-length', 'accept-encoding', 'cookie', 'authorization'
]);

const HOP_BY_HOP_RESPONSE = new Set([
  'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
  'te', 'trailer', 'transfer-encoding', 'upgrade',
  'content-encoding', 'content-length', 'set-cookie'
]);

const METHODS_WITH_BODY = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const SAFE_SEGMENT = /^[a-z0-9_\-]+$/;

function normalizePath(segments: string[]): string | null {
  if (segments.length === 0) return null;
  const parts: string[] = [];
  for (const raw of segments) {
    if (!raw) return null;
    const seg = raw.toLowerCase();
    if (seg === '..' || seg === '.') return null;
    if (seg.includes('/') || seg.includes('\\')) return null;
    if (!SAFE_SEGMENT.test(seg)) return null;
    parts.push(seg);
  }
  return parts.join('/');
}

// ─── Mock SSE stream ──────────────────────────────────────────────────────────

function mockScoreReportStream(searchParams: URLSearchParams): Response {
  const car = searchParams.get('car') ?? 'ES-3202207-MOCK0000000000000000000000001';
  const crop = searchParams.get('crop') ?? 'soybean';
  const plantedAreaHa = parseFloat(searchParams.get('plantedAreaHa') ?? '150');

  const encoder = new TextEncoder();

  function sse(event: string, data: unknown): Uint8Array {
    return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }

  function delay(ms: number): Promise<void> {
    return new Promise(r => setTimeout(r, ms));
  }

  const stream = new ReadableStream({
    async start(ctrl) {
      // 1. geometry — simulate SICAR lookup
      await delay(900);
      ctrl.enqueue(sse('geometry', {
        property: {
          carCode: car,
          status: 'AT',
          city: 'Sorriso',
          state: 'MT',
          totalAreaHa: Math.max(plantedAreaHa * 1.35, 200),
          fiscalModules: Math.ceil(plantedAreaHa / 60),
          registeredAt: '2018-03-14',
          analysisCondition: 'Regular',
          centroid: { latitude: -12.548, longitude: -55.712 },
          geometryPolygon: [
            [-55.730, -12.535], [-55.695, -12.535],
            [-55.695, -12.561], [-55.730, -12.561],
            [-55.730, -12.535],
          ],
        },
      }));

      // 2. layers — one by one with staggered delays
      const layers: Array<{ name: string; delayMs: number }> = [
        { name: 'vegetation',   delayMs: 800  },
        { name: 'soil',         delayMs: 950  },
        { name: 'climate',      delayMs: 1100 },
        { name: 'environmental',delayMs: 1300 },
        { name: 'landUse',      delayMs: 700  },
        { name: 'temperature',  delayMs: 600  },
        { name: 'topography',   delayMs: 850  },
        { name: 'zarc',         delayMs: 1050 },
      ];

      await Promise.all(
        layers.map(async ({ name, delayMs }) => {
          await delay(delayMs);
          ctrl.enqueue(sse('layer', { name, status: 'ok' }));
        })
      );

      // 3. report — synthetic ID so the redirect lands on the mock detail endpoint
      await delay(400);
      const mockDbId = `mock-${Date.now()}`;
      ctrl.enqueue(sse('report', {
        reportId: mockDbId,
        dbId: mockDbId,
        carCode: car,
        crop,
        plantedAreaHa,
      }));

      ctrl.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'X-Accel-Buffering': 'no',
      'X-Credicrops-Mock': '1',
    },
  });
}

// ─── Mock detail endpoint ─────────────────────────────────────────────────────

function mockScoreReportDetail(id: string) {
  const now = new Date().toISOString();
  const car = 'ES-3202207-MOCK0000000000000000000000001';

  const report = {
    reportId: id,
    carId: id,
    requestedAt: now,
    version: '1.0.0-mock',
    dataSources: ['SICAR', 'MapBiomas', 'SoilGrids', 'ERA5', 'IBAMA', 'ZARC'],
    property: {
      carCode: car,
      status: 'AT',
      city: 'Sorriso',
      state: 'MT',
      totalAreaHa: 432.7,
      fiscalModules: 7,
      registeredAt: '2018-03-14',
      analysisCondition: 'Regular',
      centroid: { latitude: -12.548, longitude: -55.712 },
      geometryPolygon: [
        [-55.730, -12.535], [-55.695, -12.535],
        [-55.695, -12.561], [-55.730, -12.561],
        [-55.730, -12.535],
      ],
    },
    layers: {
      vegetation: {
        ndvi: {
          current: 0.72, mean: 0.68, trendSlope: 0.003,
          trendClass: 'recovering',
          coefficientOfVariation: 0.11,
          consistencyClass: 'stable',
          timeseries: [2019,2020,2021,2022,2023,2024].map((y, i) => ({
            year: y, value: +(0.61 + i * 0.022).toFixed(3)
          })),
        },
        evi: { current: 0.61, mean: 0.57, trendSlope: 0.002 },
        ndviClass: 'high',
        moistureClass: 'moderate',
        fireRiskClass: 'low',
        summary: 'Vegetation health is strong with a consistent upward NDVI trend since 2019. No significant fire events detected in the last 5 years. EVI corroborates high biomass density.',
      },
      soil: {
        organicCarbon: { surfaceGPerKg: 18.4, class: 'moderate' },
        texture: { clayPct: 42, sandPct: 35, siltPct: 23, class: 'clayey' },
        ph: { surface: 5.8, class: 'acidic' },
        summary: 'Clay-rich oxisol with moderate organic carbon. Slightly acidic pH typical of the Cerrado-Amazon transition zone. Liming recommended prior to next season.',
      },
      climate: {
        precipitation: {
          meanAnnualMm: 1820,
          latestYearMm: 1755,
          timeseries: [2019,2020,2021,2022,2023].map((y, i) => ({
            year: y, totalMm: 1680 + i * 38
          })),
        },
        waterDeficit: { avgDeficitMonths: 2.3, chronicDeficitMonths: [7, 8], class: 'low' },
        waterBalance: { meanAnnualMm: 420, class: 'surplus' },
        extremeEvents: {
          count: 1,
          years: [{ year: 2021, zScore: -1.9, class: 'dry' }],
        },
        floodRisk: { floodAreaPct: 1.2, class: 'low' },
        waterProximity: {
          riversWithin10km: 3,
          nearestWaterBodyKm: 1.8,
          proximityClass: 'near',
        },
        summary: 'Annual rainfall of ~1,820 mm with a well-defined dry season (June–August). Water balance is positive. One mild dry anomaly in 2021 had no lasting impact.',
      },
      environmental: {
        carStatus: 'AT',
        app: { totalAreaHa: 24.3, status: 'compliant' },
        legalReserve: { totalAreaHa: 86.5, status: 'compliant', condition: 'preserved' },
        embargoes: { ibama: { activeCount: 0 }, icmbio: { activeCount: 0 } },
        overlaps: {
          conservationUnits: { count: 0, hasFullProtection: false, items: [] },
          indigenousLands: { count: 0, hasHomologated: false },
        },
        deforestation: {
          netDeforestationHa: 0,
          conversionClass: 'stable',
          alertsCount: 0,
        },
        riskScore: 92,
        riskClass: 'compliant',
        flags: [],
        summary: 'Full environmental compliance. APP and Legal Reserve areas are preserved. No active embargoes, deforestation alerts, or overlap with protected territories.',
      },
      landUse: {
        currentYear: 2024,
        agroPct: 78.4,
        nativePct: 21.6,
        conversionClass: 'stable',
        netDeforestationHa: 0,
        dominantCrop: { cropKey: 'soybean', label: 'Soybean', areaHa: 289.3, confidenceScore: 0.91 },
        riskClass: 'low',
        summary: 'Stable agricultural land use dominated by soybean. Native vegetation maintained above legal requirements. No recent land conversion detected.',
      },
      temperature: {
        thermalClass: 'tropicalWarm',
        frostRiskClass: 'none',
        heatStressClass: 'low',
        meanAnnualC: 25.8,
        meanMinC: 18.2,
        meanMaxC: 33.1,
        meanAnnualGdd: 3820,
        aptCropsIndicative: ['soybean', 'corn', 'cotton', 'sugarcane'],
        summary: 'Warm tropical climate with no frost risk. Thermal amplitude is moderate. GDD accumulation is favorable for soybean and summer crops.',
      },
      topography: {
        reliefClass: 'gentleUndulating',
        mechanizationClass: 'full',
        erosionRiskClass: 'low',
        pctFullyMechanizable: 94,
        slopeMeanPct: 3.2,
        elevationMeanM: 362,
        summary: 'Gently undulating relief with 94% of the area fully mechanizable. Low erosion risk. Topography does not restrict agricultural operations.',
      },
      zarc: {
        topAnnualCulture: {
          culture: 'Soja',
          management: 'Sequeiro',
          aptitudeScore: 3,
          aptitudeLabel: 'High aptitude',
          plantingWindow: 'Oct 1 – Dec 31',
        },
        topPerennialCulture: {
          culture: 'Café Arábica',
          management: 'Sequeiro',
          aptitudeScore: 2,
          aptitudeLabel: 'Moderate aptitude',
        },
        isPlantingSeason: true,
        proagroEligible: true,
        annualCulturesCount: 12,
        summary: 'Within the soybean planting window per ZARC. High aptitude classification for rain-fed soybean. Property is Proagro-eligible.',
      },
    },
    cropValidation: {
      declared: { cropKey: 'soybean', label: 'Soybean', plantedAreaHa: 289.3 },
      observed: {
        dominantCropKey: 'soybean',
        dominantCropLabel: 'Soybean',
        confidenceScore: 0.91,
        confidenceLabel: 'veryHigh',
        yearsPresent: 6,
        consecutiveYears: 6,
      },
      areaCheck: {
        plantedAreaHa: 289.3,
        propertyTotalHa: 432.7,
        agroAreaHa: 339.4,
        plantedVsAgroPct: 85.2,
        plantedVsTotalPct: 66.9,
        isPlausible: true,
      },
      match: true,
      matchClass: 'exact',
      matchDetail: 'Declared soybean matches satellite-observed dominant crop with 91% confidence over 6 consecutive years.',
    },
    score: {
      total: 86,
      riskClass: 'compliant',
      riskLabel: 'Low Risk',
      dimensions: {
        vegetation:    { score: 18, max: 20, pct: 90 },
        soil:          { score: 14, max: 18, pct: 78 },
        climate:       { score: 16, max: 18, pct: 89 },
        environmental: { score: 20, max: 20, pct: 100 },
        landUse:       { score: 8,  max: 10, pct: 80 },
        temperature:   { score: 5,  max: 6,  pct: 83 },
        topography:    { score: 4,  max: 5,  pct: 80 },
        zarc:          { score: 3,  max: 3,  pct: 100 },
      },
      flags: [],
    },
    analysis: {
      recommendation: 'approve',
      conditions: [],
      strengths: [
        'Full environmental compliance with no active embargoes',
        'Strong and recovering NDVI trend over 6 years',
        'High-aptitude ZARC classification for rain-fed soybean',
        'Fully mechanizable topography with low erosion risk',
        'Declared crop matches satellite observation with very high confidence',
      ],
      risks: [
        'Slightly acidic soil pH (5.8) — liming may improve yields',
        'One dry anomaly recorded in 2021 (minor, non-recurring)',
      ],
      summary: 'The property presents a strong agronomic profile with excellent environmental compliance, consistent vegetation health, and full alignment between declared and observed land use. Risk profile is low. Recommended for approval.',
    },
  };

  return NextResponse.json(report, {
    headers: { 'X-Credicrops-Mock': '1' },
  });
}

// ─── Mock reports list ────────────────────────────────────────────────────────

function mockScoreReportsList() {
  const items = Array.from({ length: 3 }, (_, i) => ({
    id: `mock-${1000 + i}`,
    clientId: 'mock-client',
    requestedBy: 'demo@credicrops.com',
    carCode: `MT-510${6400 + i}-MOCK${String(i).padStart(28, '0')}`,
    uf: 'MT',
    requestPayload: {},
    version: '1.0.0-mock',
    requestKey: null,
    updatedAt: new Date(Date.now() - i * 86_400_000).toISOString(),
    createdAt: new Date(Date.now() - i * 86_400_000).toISOString(),
    scoreTotal: [86, 71, 54][i],
    layerStatusCounts: { ok: 8, attention: 0, error: 0 },
  }));

  return NextResponse.json(
    { data: items, total: items.length, hasNext: false, hasPrev: false },
    { headers: { 'X-Credicrops-Mock': '1' } }
  );
}

// ─── Proxy handler ────────────────────────────────────────────────────────────

async function handler(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const pathKey = normalizePath(path);
  if (!pathKey) {
    return NextResponse.json({ error: 'Bad Request' }, { status: 400 });
  }

  // Try the upstream first
  let upstream: Response | null = null;
  try {
    const targetUrl = `${API_URL}/${pathKey}${req.nextUrl.search}`;

    const forwardedHeaders = new Headers();
    req.headers.forEach((value, key) => {
      if (!HOP_BY_HOP_REQUEST.has(key.toLowerCase())) {
        forwardedHeaders.set(key, value);
      }
    });

    const init: RequestInit & { duplex?: 'half' } = {
      method: req.method,
      headers: forwardedHeaders,
      redirect: 'manual',
      signal: req.signal,
    };
    if (METHODS_WITH_BODY.has(req.method) && req.body) {
      init.body = req.body;
      init.duplex = 'half';
    }

    upstream = await fetch(targetUrl, init);
  } catch {
    // Network error — fall through to mock
  }

  const upstreamOk = upstream && upstream.ok;

  // ── Mock fallback ──────────────────────────────────────────────────────────
  if (!upstreamOk) {
    // Score report SSE stream
    if (pathKey === 'score/report/stream') {
      return mockScoreReportStream(req.nextUrl.searchParams);
    }

    // Single report detail: score/reports/<id>
    const detailMatch = pathKey.match(/^score\/reports\/(.+)$/);
    if (detailMatch && req.method === 'GET') {
      return mockScoreReportDetail(detailMatch[1]);
    }

    // Reports list
    if (pathKey === 'score/reports' && req.method === 'GET') {
      return mockScoreReportsList();
    }

    // DELETE — just 200
    if (pathKey.startsWith('score/reports/') && req.method === 'DELETE') {
      return new NextResponse(null, { status: 200 });
    }
  }

  // Upstream responded — pass it through
  const responseHeaders = new Headers();
  upstream!.headers.forEach((value, key) => {
    if (!HOP_BY_HOP_RESPONSE.has(key.toLowerCase())) {
      responseHeaders.set(key, value);
    }
  });

  return new NextResponse(upstream!.body, {
    status: upstream!.status,
    statusText: upstream!.statusText,
    headers: responseHeaders,
  });
}

export {
  handler as DELETE,
  handler as GET,
  handler as HEAD,
  handler as OPTIONS,
  handler as PATCH,
  handler as POST,
  handler as PUT,
};
