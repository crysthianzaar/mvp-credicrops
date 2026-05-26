export type ScoreReportListItem = {
  id: string;
  clientId: string;
  requestedBy: string;
  carCode: string;
  uf: string;
  requestPayload: unknown;
  version: string;
  requestKey: string | unknown;
  updatedAt: unknown;
  createdAt: unknown;
  scoreTotal: number;
  layerStatusCounts: {
    ok: string | number;
    attention: string | number;
    error: string | number;
  };
};

export type ScoreReportsResponse = {
  data: ScoreReportListItem[];
  total: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type Centroid = { latitude: number; longitude: number };

export type ScoreReportDetails = {
  reportId: string;
  carId: string;
  requestedAt: unknown;
  version: string;
  dataSources: string[];
  layerMeta?: Record<string, unknown>;
  property: {
    carCode: string;
    status: string;
    city: string;
    state: string;
    totalAreaHa: number;
    fiscalModules: number;
    registeredAt: string;
    analysisCondition: string;
    centroid: Centroid;
    geometryPolygon: Array<[unknown, unknown]>;
  };
  layers: {
    vegetation: {
      ndvi: {
        current: number;
        mean: number;
        trendSlope: number;
        trendClass: 'recovering' | 'stable' | 'declining';
        coefficientOfVariation: number;
        consistencyClass: 'stable' | 'moderate' | 'unstable';
        timeseries: Array<{ year: string | number; value: number }>;
      };
      evi: { current: number; mean: number; trendSlope: number };
      ndviClass: 'veryLow' | 'low' | 'moderate' | 'high' | 'veryHigh';
      moistureClass: 'low' | 'moderate' | 'high';
      fireRiskClass: 'low' | 'moderate' | 'high';
      summary: string;
    };
    soil: {
      organicCarbon: {
        surfaceGPerKg: number;
        class: 'veryLow' | 'low' | 'moderate' | 'high';
      };
      texture: {
        clayPct: number;
        sandPct: number;
        siltPct: number;
        class: 'sandy' | 'silty' | 'clayey' | 'loamy';
      };
      ph: {
        surface: number;
        class: 'veryAcidic' | 'acidic' | 'neutral' | 'alkaline';
      };
      summary: string;
    };
    climate: {
      precipitation: {
        meanAnnualMm: number;
        latestYearMm: number;
        timeseries: Array<{ year: string | number; totalMm: number }>;
      };
      waterDeficit: {
        avgDeficitMonths: number;
        chronicDeficitMonths: Array<string | number>;
        class: 'low' | 'moderate' | 'high' | 'veryHigh';
      };
      waterBalance: {
        meanAnnualMm: number;
        class: 'surplus' | 'balanced' | 'mildDeficit' | 'severeDeficit';
      };
      extremeEvents: {
        count: string | number;
        years: Array<{
          year: string | number;
          zScore: number;
          class: 'veryDry' | 'dry' | 'normal' | 'wet' | 'veryWet';
        }>;
      };
      floodRisk: { floodAreaPct: number; class: 'low' | 'moderate' | 'high' };
      waterProximity: {
        riversWithin10km: string | number;
        nearestWaterBodyKm: number | unknown | null;
        proximityClass: 'near' | 'moderate' | 'far' | 'unknown';
      };
      summary: string;
    };
    environmental: {
      carStatus: string;
      app: { totalAreaHa: number; status: string };
      legalReserve: { totalAreaHa: number; status: string; condition: string };
      embargoes: {
        ibama: { activeCount: string | number };
        icmbio: { activeCount: string | number };
      };
      overlaps: {
        conservationUnits: {
          count: string | number;
          hasFullProtection: boolean;
          items: Array<{ name: string; category: string; group: string }>;
        };
        indigenousLands: { count: string | number; hasHomologated: boolean };
      };
      deforestation: {
        netDeforestationHa: number;
        conversionClass: 'stable' | 'minorChange' | 'significantChange';
        alertsCount: string | number;
      };
      riskScore: string | number;
      riskClass: 'compliant' | 'attention' | 'nonCompliant' | 'critical';
      flags: string[];
      summary: string;
    };
    landUse: {
      currentYear: string | number;
      agroPct: number;
      nativePct: number;
      conversionClass: 'stable' | 'minorChange' | 'significantChange';
      netDeforestationHa: number;
      dominantCrop: {
        cropKey: string;
        label: string;
        areaHa: number;
        confidenceScore: number;
      };
      riskClass: 'low' | 'medium' | 'high' | 'veryHigh';
      summary: string;
    };
    temperature: {
      thermalClass: 'tropicalHot' | 'tropicalWarm' | 'subtropical' | 'temperate' | 'cool';
      frostRiskClass: 'none' | 'low' | 'moderate' | 'high';
      heatStressClass: 'none' | 'low' | 'moderate' | 'high';
      meanAnnualC: number;
      meanMinC: number;
      meanMaxC: number;
      meanAnnualGdd: number;
      aptCropsIndicative: string[];
      summary: string;
    };
    topography: {
      reliefClass: 'flat' | 'gentleUndulating' | 'undulating' | 'strongUndulating' | 'mountainous' | 'escarpment';
      mechanizationClass: 'full' | 'partial' | 'restricted' | 'impractical';
      erosionRiskClass: 'veryLow' | 'low' | 'moderate' | 'high' | 'veryHigh';
      pctFullyMechanizable: number;
      slopeMeanPct: number | unknown;
      elevationMeanM: number | unknown;
      summary: string;
    };
    zarc: {
      topAnnualCulture: {
        culture: string;
        management: 'Sequeiro' | 'Irrigado';
        aptitudeScore: number;
        aptitudeLabel: string;
        plantingWindow: string | unknown;
      } | unknown;
      topPerennialCulture: {
        culture: string;
        management: 'Sequeiro' | 'Irrigado';
        aptitudeScore: number;
        aptitudeLabel: string;
      } | unknown;
      isPlantingSeason: boolean;
      proagroEligible: boolean;
      annualCulturesCount: number;
      summary: string;
    };
  };
  cropValidation: {
    declared: { cropKey: string; label: string; plantedAreaHa: number };
    observed: {
      dominantCropKey: string;
      dominantCropLabel: string;
      confidenceScore: number;
      confidenceLabel: 'veryHigh' | 'high' | 'moderate' | 'low';
      yearsPresent: string | number;
      consecutiveYears: string | number;
    };
    areaCheck: {
      plantedAreaHa: number;
      propertyTotalHa: number;
      agroAreaHa: number;
      plantedVsAgroPct: number;
      plantedVsTotalPct: number;
      isPlausible: boolean;
    };
    match: boolean;
    matchClass: 'exact' | 'compatible' | 'divergent';
    matchDetail: string;
  };
  score: {
    total: number;
    riskClass: 'compliant' | 'attention' | 'nonCompliant' | 'critical';
    riskLabel: string;
    dimensions: Record<string, { score: number; max: number; pct: number }>;
    flags: string[];
  };
  analysis: {
    recommendation: 'approve' | 'approveWithConditions' | 'review' | 'reject';
    conditions: string[];
    strengths: string[];
    risks: string[];
    summary: string;
  };
};
