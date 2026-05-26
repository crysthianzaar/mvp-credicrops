'use client';

import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const BASE = 'https://api.credicrops.com/v1';

/* ── Types ────────────────────────────────────────────────── */
type Param = { name: string; type: string; required?: boolean; desc: string };
type QueryMode = 'taxid' | 'polygon' | 'latlng';

type Endpoint = {
  method: 'GET' | 'POST';
  path: string;
  title: string;
  desc: string;
  section: string;
  modes: QueryMode[];
  car_only?: boolean;
  params: Param[];
  response: string;
};

/* ── Endpoints ────────────────────────────────────────────── */
const endpoints: Endpoint[] = [
  /* ── Overview ── */
  {
    method: 'GET', section: 'Overview',
    path: '/property',
    title: 'Property Overview',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Returns a complete territorial summary combining all 29 data layers. Query by TAX ID (recommended), GeoJSON polygon, or lat/lng point.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID. Recommended — enables legal & registry layers.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon for the area of interest.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees (WGS-84). Pair with lng.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees (WGS-84). Pair with lat.' },
      { name: 'layers',  type: 'string[]',required: false, desc: 'Layer subset to include. Omit for full response.' },
    ],
    response: `{
  "tax_id": "MT-5107909-A1B2C3...",
  "name": "Fazenda São Lucas",
  "area_ha": 1240,
  "state": "Mato Grosso",
  "municipality": "Sorriso",
  "score": 8.4,
  "risk_level": "LOW",
  "coherence": "MATCH",
  "query_mode": "taxid",
  "generated_at": "2025-01-15T14:34:00Z"
}`,
  },
  {
    method: 'POST', section: 'Overview',
    path: '/property/score',
    title: 'Property Score',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Generates a composite territorial intelligence score (0–10) across all signal dimensions. Accepts TAX ID, polygon, or coordinates as the area identifier.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID. Enables compliance and registry dimensions.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees (WGS-84).' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees (WGS-84).' },
      { name: 'weights', type: 'object',  required: false, desc: 'Custom weight map per dimension — must sum to 1.0.' },
    ],
    response: `{
  "score": 8.4,
  "risk_level": "LOW",
  "query_mode": "taxid",
  "dimensions": {
    "vegetation":   { "score": 8.9, "weight": 0.25 },
    "compliance":   { "score": 9.2, "weight": 0.25 },
    "climate":      { "score": 8.1, "weight": 0.20 },
    "productivity": { "score": 7.8, "weight": 0.20 },
    "coherence":    { "score": 8.0, "weight": 0.10 }
  },
  "generated_at": "2025-01-15T14:34:00Z"
}`,
  },

  /* ── Vegetation ── */
  {
    method: 'GET', section: 'Vegetation',
    path: '/layers/vegetation',
    title: 'Satellite Vegetation (NDVI/EVI)',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Time series of NDVI and EVI indexes from Sentinel-2 imagery since 2015. Works with any of the three location modes.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
      { name: 'from',    type: 'date',    required: false, desc: 'Start date ISO 8601. Default: 2015-01-01.' },
      { name: 'to',      type: 'date',    required: false, desc: 'End date ISO 8601. Default: today.' },
      { name: 'index',   type: 'enum',    required: false, desc: '"ndvi" | "evi" | "savi" | "ndwi". Default: ndvi.' },
    ],
    response: `{
  "index": "ndvi",
  "resolution": "10m",
  "query_mode": "polygon",
  "series": [
    { "date": "2024-11-01", "value": 0.74, "cloud_cover": 0.03 },
    { "date": "2024-10-01", "value": 0.71, "cloud_cover": 0.08 },
    { "date": "2024-09-01", "value": 0.68, "cloud_cover": 0.12 }
  ],
  "trend": "stable",
  "historical_avg": 0.71,
  "anomalies": []
}`,
  },
  {
    method: 'GET', section: 'Vegetation',
    path: '/layers/spectral-indices',
    title: 'Advanced Spectral Indices',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'NDWI for moisture stress, SAVI for bare soil exposure, and EVI for dense vegetation detection.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
      { name: 'date',    type: 'date',    required: false, desc: 'Reference date. Default: latest available.' },
    ],
    response: `{
  "date": "2024-11-01",
  "query_mode": "latlng",
  "ndwi": { "value": 0.31, "status": "adequate" },
  "savi": { "value": 0.18, "status": "low_bare_soil" },
  "evi":  { "value": 0.61, "status": "healthy" }
}`,
  },
  {
    method: 'GET', section: 'Vegetation',
    path: '/layers/phenology',
    title: 'Crop Phenological Stage',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Identifies current crop development phase — vegetative, flowering, or maturation — from spectral signature patterns.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "crop": "soybean",
  "stage": "vegetative",
  "stage_start": "2024-10-15",
  "estimated_harvest": "2025-02-10",
  "confidence": 0.91,
  "query_mode": "taxid"
}`,
  },

  /* ── Soil ── */
  {
    method: 'GET', section: 'Soil',
    path: '/layers/soil',
    title: 'Soil & Agricultural Suitability',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Soil profile including pH, CEC, clay content, organic matter, effective rooting depth, and water retention capacity.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "ph": 5.8,
  "cec": 12.4,
  "clay_pct": 38,
  "organic_matter_pct": 2.9,
  "effective_depth_cm": 120,
  "water_retention": "high",
  "suitability": "very_good",
  "query_mode": "taxid"
}`,
  },
  {
    method: 'GET', section: 'Soil',
    path: '/layers/soil/chemistry',
    title: 'Soil Chemistry',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Macronutrient concentrations (N, P, K, Ca, Mg, S) and micronutrients, correlated with regional benchmarks.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "nitrogen_ppm": 28,
  "phosphorus_ppm": 14,
  "potassium_ppm": 180,
  "calcium_ppm": 1840,
  "magnesium_ppm": 320,
  "sulfur_ppm": 12,
  "benchmark_crop": "soybean",
  "fertility_index": "high",
  "query_mode": "polygon"
}`,
  },
  {
    method: 'GET', section: 'Soil',
    path: '/layers/topography',
    title: 'Topography & Relief',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Digital elevation model, average slope, terrain ruggedness index, and erosion risk classification.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "avg_elevation_m": 412,
  "avg_slope_pct": 2.1,
  "ruggedness_index": "low",
  "erosion_risk": "LOW",
  "dem_resolution": "30m",
  "query_mode": "latlng"
}`,
  },

  /* ── Climate ── */
  {
    method: 'GET', section: 'Climate',
    path: '/layers/climate',
    title: 'Climate Patterns',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: '30-year historical climate baseline, annual rainfall, temperature range, growing degree days, and seasonal precipitation distribution.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
      { name: 'years',   type: 'number',  required: false, desc: 'Rolling window in years. Default: 30.' },
    ],
    response: `{
  "annual_rainfall_mm": 1840,
  "rainy_months": ["Oct","Nov","Dec","Jan","Feb","Mar"],
  "avg_temp_c": 26.4,
  "min_temp_c": 18.2,
  "max_temp_c": 34.1,
  "growing_degree_days": 3820,
  "drought_risk": "LOW",
  "query_mode": "taxid"
}`,
  },
  {
    method: 'GET', section: 'Climate',
    path: '/layers/water-balance',
    title: 'Water Balance',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Monthly evapotranspiration, soil water deficit, and water availability index (Thornthwaite-Mather method).',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "annual_et_mm": 1280,
  "avg_deficit_mm": 48,
  "avg_surplus_mm": 560,
  "water_availability_index": 0.87,
  "irrigation_need": "none",
  "query_mode": "polygon"
}`,
  },
  {
    method: 'GET', section: 'Climate',
    path: '/layers/thermal-range',
    title: 'Thermal Range',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Heat stress days per season, frost-free period, and thermal suitability for major crops.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "heat_stress_days_per_season": 4,
  "frost_free_days": 365,
  "thermal_suitability": {
    "soybean": "optimal",
    "corn":    "optimal",
    "cotton":  "good"
  },
  "query_mode": "latlng"
}`,
  },

  /* ── Environmental ── */
  {
    method: 'GET', section: 'Environmental',
    path: '/layers/compliance',
    title: 'Environmental Compliance (TAX ID/SEMA)',
    modes: ['taxid'],
    car_only: true,
    desc: 'Legal Reserve (RL) and Permanent Preservation Area (APP) compliance status, deforestation alerts, and embargo history. Requires TAX ID — this layer queries official government registries tied to the property\'s legal identifier.',
    params: [
      { name: 'tax_id', type: 'string', required: true, desc: 'TAX ID. Required — no alternative query mode available for legal compliance data.' },
    ],
    response: `{
  "tax_id": "MT-5107909-A1B2C3...",
  "car_status": "active",
  "legal_reserve_pct": 22.4,
  "legal_reserve_required_pct": 20.0,
  "app_status": "compliant",
  "deforestation_alerts": 0,
  "embargo_history": [],
  "compliance_score": 9.2,
  "query_mode": "taxid"
}`,
  },
  {
    method: 'GET', section: 'Environmental',
    path: '/layers/fire-history',
    title: 'Fire History',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'INPE fire hotspot incidents from 2000 to present, burned area estimates, and fire recurrence classification.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
      { name: 'from',    type: 'date',    required: false, desc: 'Start year. Default: 2000.' },
    ],
    response: `{
  "incidents_total": 0,
  "last_incident": null,
  "burned_area_ha": 0,
  "recurrence": "none",
  "source": "INPE/BDQueimadas",
  "query_mode": "polygon"
}`,
  },
  {
    method: 'GET', section: 'Environmental',
    path: '/layers/phytosanitary-risk',
    title: 'Phytosanitary Risk',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Regional pest and disease pressure index, pest corridor proximity, and agrochemical residue risk classification.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "pest_pressure_index": 2.1,
  "nearest_pest_corridor_km": 84,
  "primary_risks": ["Asian_soybean_rust", "whitefly"],
  "residue_risk": "LOW",
  "risk_class": "MODERATE",
  "query_mode": "latlng"
}`,
  },
  {
    method: 'GET', section: 'Environmental',
    path: '/layers/zoning',
    title: 'Agricultural Zoning',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'ZARC recommended planting windows, IBGE land-use classification, and conservation restrictions.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
      { name: 'crop',    type: 'string',  required: false, desc: 'Crop type for ZARC lookup. Default: most recent.' },
    ],
    response: `{
  "zarc_crop": "soybean",
  "recommended_windows": [
    { "from": "2024-10-01", "to": "2024-11-20", "risk": "low" },
    { "from": "2024-11-21", "to": "2024-12-20", "risk": "moderate" }
  ],
  "ibge_land_use": "agricultural",
  "conservation_restrictions": [],
  "query_mode": "taxid"
}`,
  },

  /* ── Land ── */
  {
    method: 'GET', section: 'Land',
    path: '/layers/registry',
    title: 'Land Registry',
    modes: ['taxid'],
    car_only: true,
    desc: 'SIGEF/SNCI official geodata cross-reference, ownership records, and overlapping claims. Requires TAX ID — land registry data is indexed exclusively by the property\'s legal identifier.',
    params: [
      { name: 'tax_id', type: 'string', required: true, desc: 'TAX ID. Required — registry lookup is tied to the legal property identifier.' },
    ],
    response: `{
  "tax_id": "MT-5107909-A1B2C3...",
  "sigef_match": true,
  "registered_area_ha": 1242,
  "satellite_area_ha": 1238,
  "overlap_claims": 0,
  "registry_status": "clear",
  "last_transfer_year": 2018,
  "query_mode": "taxid"
}`,
  },
  {
    method: 'GET', section: 'Land',
    path: '/layers/land-use',
    title: 'Land Use & Coverage',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Annual MapBiomas land-use classification (cropland, pasture, native vegetation, water bodies) from 1985 to present.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
      { name: 'year',    type: 'number',  required: false, desc: 'Reference year. Default: most recent available.' },
    ],
    response: `{
  "year": 2024,
  "cropland_pct": 82.4,
  "pasture_pct": 8.1,
  "native_veg_pct": 7.9,
  "water_pct": 1.6,
  "source": "MapBiomas",
  "query_mode": "polygon"
}`,
  },
  {
    method: 'GET', section: 'Land',
    path: '/layers/fragmentation',
    title: 'Area Fragmentation',
    modes: ['taxid', 'polygon'],
    desc: 'Contiguity index, number of disconnected land patches, and effective mesh size. Requires a defined boundary — not available via lat/lng point.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon defining the analysis boundary.' },
    ],
    response: `{
  "patches": 2,
  "contiguity_index": 0.94,
  "largest_patch_ha": 1180,
  "effective_mesh_size_ha": 620,
  "fragmentation_class": "low",
  "query_mode": "taxid"
}`,
  },
  {
    method: 'GET', section: 'Land',
    path: '/layers/hydrography',
    title: 'Hydrography & Water Bodies',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Named water bodies, stream density, proximity to riparian zones, and surface water permanence class.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "stream_density_km_km2": 0.8,
  "water_bodies": [
    { "type": "stream", "name": "Córrego Bom Jardim", "app_buffer_m": 30 }
  ],
  "surface_water_permanence": "seasonal",
  "riparian_compliance": true,
  "query_mode": "taxid"
}`,
  },

  /* ── Infrastructure ── */
  {
    method: 'GET', section: 'Infrastructure',
    path: '/layers/logistics',
    title: 'Logistics Viability',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Distance to nearest grain terminal, paved road access, seasonal road conditions, and freight cost benchmarks.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "nearest_terminal_km": 28,
  "nearest_terminal_name": "Terminal Graneleiro Sorriso",
  "paved_road_km": 4.2,
  "road_condition": "good",
  "freight_brl_t": 68,
  "logistics_score": 8.3,
  "query_mode": "latlng"
}`,
  },
  {
    method: 'GET', section: 'Infrastructure',
    path: '/layers/storage',
    title: 'Storage Capacity',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'On-farm grain storage infrastructure, silos count, total capacity, and regional warehousing network proximity.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "on_farm_silos": 2,
  "on_farm_capacity_t": 4800,
  "nearest_cooperative_km": 14,
  "nearest_cooperative_capacity_t": 280000,
  "storage_coverage_ratio": 1.24,
  "query_mode": "taxid"
}`,
  },
  {
    method: 'GET', section: 'Infrastructure',
    path: '/layers/internal-infra',
    title: 'Internal Infrastructure',
    modes: ['taxid', 'polygon'],
    desc: 'On-farm road network, irrigation systems, electrification, and mechanization proxy from satellite optical signatures. Requires a boundary — not available via lat/lng.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon defining the property boundary.' },
    ],
    response: `{
  "internal_road_km": 18.4,
  "irrigation_detected": false,
  "center_pivot_count": 0,
  "electrification": true,
  "mechanization_proxy": "high",
  "query_mode": "polygon"
}`,
  },

  /* ── Productivity ── */
  {
    method: 'GET', section: 'Productivity',
    path: '/layers/productivity',
    title: 'Observed Productivity',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Per-hectare yield estimates from spectral signal integration, correlated with CONAB municipal benchmarks.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
      { name: 'crop',    type: 'string',  required: false, desc: 'Crop to query. Default: most recently detected.' },
      { name: 'seasons', type: 'number',  required: false, desc: 'Number of past seasons. Default: 5.' },
    ],
    response: `{
  "crop": "soybean",
  "seasons": [
    { "year": "2023/24", "yield_t_ha": 3.6, "vs_regional_pct": 116 },
    { "year": "2022/23", "yield_t_ha": 3.4, "vs_regional_pct": 110 },
    { "year": "2021/22", "yield_t_ha": 3.1, "vs_regional_pct": 100 }
  ],
  "avg_yield_t_ha": 3.4,
  "trend": "above_regional",
  "query_mode": "taxid"
}`,
  },
  {
    method: 'GET', section: 'Productivity',
    path: '/layers/volatility',
    title: 'Productive Volatility',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Year-over-year yield oscillation, coefficient of variation, and structural risk classification.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "coefficient_of_variation": 0.12,
  "worst_year_yield_t_ha": 2.8,
  "best_year_yield_t_ha": 3.9,
  "volatility_class": "LOW",
  "structural_risk": "LOW",
  "query_mode": "polygon"
}`,
  },
  {
    method: 'GET', section: 'Productivity',
    path: '/layers/regional-indices',
    title: 'Regional Productivity Indices',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Regional average yield and economic history, multi-year benchmarks, and land value trends.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "municipality": "Sorriso",
  "state": "Mato Grosso",
  "regional_avg_yield_t_ha": 3.1,
  "land_value_brl_ha": 28500,
  "land_value_trend": "stable",
  "economic_risk": "LOW",
  "query_mode": "latlng"
}`,
  },
  {
    method: 'GET', section: 'Productivity',
    path: '/layers/production-costs',
    title: 'Estimated Production Costs',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Per-hectare production cost estimates based on region, crop type, logistics, and input price benchmarks.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
      { name: 'crop',    type: 'string',  required: false, desc: 'Crop type. Default: most recently detected.' },
    ],
    response: `{
  "crop": "soybean",
  "cost_brl_ha": 4820,
  "cost_usd_ha": 964,
  "breakdown": {
    "inputs_pct": 52,
    "logistics_pct": 18,
    "machinery_pct": 16,
    "land_pct": 14
  },
  "reference_date": "2025-01",
  "query_mode": "taxid"
}`,
  },
  {
    method: 'GET', section: 'Productivity',
    path: '/layers/management-history',
    title: 'Management History',
    modes: ['taxid', 'polygon', 'latlng'],
    desc: 'Fertilization and liming records, crop rotation sequences, and agronomic practices adopted over the years.',
    params: [
      { name: 'tax_id',  type: 'string',  required: false, desc: 'TAX ID.' },
      { name: 'polygon', type: 'GeoJSON', required: false, desc: 'GeoJSON Polygon or MultiPolygon.' },
      { name: 'lat',     type: 'number',  required: false, desc: 'Latitude in decimal degrees.' },
      { name: 'lng',     type: 'number',  required: false, desc: 'Longitude in decimal degrees.' },
    ],
    response: `{
  "rotation": ["soybean", "corn", "soybean", "cotton"],
  "last_liming_year": 2022,
  "fertilization_frequency": "annual",
  "cover_crops": true,
  "no_till": true,
  "query_mode": "taxid"
}`,
  },

  /* ── Intelligence ── */
  {
    method: 'GET', section: 'Intelligence',
    path: '/layers/coherence',
    title: 'Data Coherence',
    modes: ['taxid'],
    car_only: true,
    desc: 'Cross-validates declared property information against satellite observation. Requires TAX ID — coherence analysis compares registered legal data against observed ground truth.',
    params: [
      { name: 'tax_id', type: 'string', required: true, desc: 'TAX ID. Required — cross-validation needs the declared legal data as reference.' },
    ],
    response: `{
  "tax_id": "MT-5107909-A1B2C3...",
  "result": "MATCH",
  "declared_area_ha": 1240,
  "satellite_area_ha": 1238,
  "area_delta_pct": 0.16,
  "land_use_match": true,
  "vegetation_match": true,
  "flags": [],
  "query_mode": "taxid"
}`,
  },
];

/* ── Helpers ───────────────────────────────────────────────── */
const MC = {
  GET:  { bg: 'rgba(0,212,255,.08)',  border: 'rgba(0,212,255,.2)',  text: '#00d4ff' },
  POST: { bg: 'rgba(245,166,35,.08)', border: 'rgba(245,166,35,.2)', text: '#f5a623' },
};

const MODE_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  taxid:   { label: 'TAX ID',  color: '#3ddc84', bg: 'rgba(61,220,132,.08)'  },
  polygon: { label: 'Polygon', color: '#00d4ff', bg: 'rgba(0,212,255,.08)'   },
  latlng:  { label: 'Lat/Lng', color: '#a855f7', bg: 'rgba(168,85,247,.08)'  },
};

const sections = [...new Set(endpoints.map(e => e.section))];

function json(s: string) {
  return s.replace(
    /("(?:[^"\\]|\\.)*")(\s*:)?|(\btrue\b|\bfalse\b|\bnull\b)|(\b\d+\.?\d*\b)/g,
    (m, str, colon, kw, num) => {
      if (str && colon) return `<span style="color:#7dd3a8">${str}</span>${colon}`;
      if (str)          return `<span style="color:#fbbf24">${str}</span>`;
      if (kw)           return `<span style="color:#c084fc">${kw}</span>`;
      if (num)          return `<span style="color:#60a5fa">${num}</span>`;
      return m;
    }
  );
}

function slugify(path: string) {
  return path.replace(/[/{} ]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

/* ── Page ─────────────────────────────────────────────────── */
export default function ApiDocsPage() {
  const [activeIdx, setActiveIdx] = useState(0);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const responseRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = rowRefs.current.findIndex(r => r === entry.target);
            if (idx >= 0) {
              setActiveIdx(idx);
              responseRefs.current[idx]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
          }
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
    );
    rowRefs.current.forEach(r => r && obs.observe(r));
    return () => obs.disconnect();
  }, []);

  return (
    <div className="flex min-h-screen flex-col" style={{ background: '#04080b', color: '#e6ece6' }}>

      {/* ── Top nav ── */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 py-3 backdrop-blur-md"
        style={{ borderBottom: '1px solid rgba(255,255,255,.07)', background: 'rgba(4,8,11,.92)' }}>
        <div className="flex items-center gap-5">
          <a href="/" className="flex items-center gap-2.5">
            <img src="/credicrops.png" alt="Credicrops" className="size-7 rounded-md object-contain" />
            <span className="text-sm font-bold">Credicrops</span>
          </a>
          <span className="text-xs" style={{ color: 'rgba(255,255,255,.15)' }}>/</span>
          <span className="text-sm font-semibold" style={{ color: '#00d4ff' }}>API Reference</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold tracking-widest uppercase"
            style={{ background: 'rgba(61,220,132,.08)', border: '1px solid rgba(61,220,132,.2)', color: '#3ddc84' }}>
            <span className="size-1.5 rounded-full" style={{ background: '#3ddc84' }} /> v1 · Stable
          </span>
        </div>
      </header>

      <div className="flex flex-1 mx-auto w-full max-w-[1400px]">

        {/* ── Left sidebar ── */}
        <aside className="hidden lg:flex flex-col shrink-0 w-60 py-8 px-4 sticky top-14 h-[calc(100vh-56px)] overflow-y-auto"
          style={{ borderRight: '1px solid rgba(255,255,255,.07)' }}>

          {/* Auth + modes legend */}
          <div className="mb-5 rounded-xl p-4 text-[11px]"
            style={{ background: '#0b1418', border: '1px solid rgba(255,255,255,.07)' }}>
            <p className="mb-1 text-[9px] font-black uppercase tracking-widest" style={{ color: '#607068' }}>Authentication</p>
            <code style={{ color: '#f5a623' }}>X-API-Key: {'<your_key>'}</code>
            <p className="mt-3 mb-1 text-[9px] font-black uppercase tracking-widest" style={{ color: '#607068' }}>Base URL</p>
            <code className="break-all text-[10px]" style={{ color: '#00d4ff' }}>{BASE}</code>
          </div>

          {/* Query modes legend */}
          <div className="mb-5 rounded-xl p-3 text-[10px]"
            style={{ background: '#0b1418', border: '1px solid rgba(255,255,255,.07)' }}>
            <p className="mb-2 text-[9px] font-black uppercase tracking-widest" style={{ color: '#607068' }}>Query modes</p>
            {Object.entries(MODE_LABELS).map(([k, v]) => (
              <div key={k} className="flex items-center gap-2 mb-1.5">
                <span className="rounded px-1.5 py-0.5 text-[8px] font-black shrink-0"
                  style={{ background: v.bg, color: v.color }}>{v.label}</span>
                <span style={{ color: '#607068' }}>
                  {k === 'taxid' ? 'TAX ID · best precision' : k === 'polygon' ? 'GeoJSON boundary' : 'lat / lng coordinates'}
                </span>
              </div>
            ))}
          </div>

          {sections.map(sec => (
            <div key={sec} className="mb-4">
              <p className="mb-1.5 px-3 text-[9px] font-black uppercase tracking-widest" style={{ color: '#607068' }}>{sec}</p>
              {endpoints.filter(e => e.section === sec).map((ep) => {
                const idx = endpoints.indexOf(ep);
                const isActive = idx === activeIdx;
                return (
                  <a key={ep.path}
                    href={`#ep-${slugify(ep.path)}`}
                    className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-[11px] transition-all"
                    style={{
                      color: isActive ? '#e6ece6' : '#607068',
                      background: isActive ? 'rgba(255,255,255,.04)' : 'transparent',
                    }}>
                    <span className="shrink-0 rounded px-1.5 py-0.5 text-[8px] font-black"
                      style={{ background: MC[ep.method].bg, color: MC[ep.method].text }}>{ep.method}</span>
                    <span className="truncate font-mono">
                      {ep.path.replace('/layers', '').replace('/property', '') || '/'}
                    </span>
                    {ep.car_only && (
                      <span className="ml-auto shrink-0 rounded px-1 text-[7px] font-black"
                        style={{ background: 'rgba(61,220,132,.07)', color: '#3ddc84' }}>TAX ID</span>
                    )}
                  </a>
                );
              })}
            </div>
          ))}
        </aside>

        {/* ── Center ── */}
        <main className="flex-1 min-w-0 border-r" style={{ borderColor: 'rgba(255,255,255,.07)' }}>

          {/* Intro */}
          <div className="px-10 py-14 border-b" style={{ borderColor: 'rgba(255,255,255,.07)' }}>
            <p className="mb-3 text-[10px] font-black uppercase tracking-widest" style={{ color: '#00d4ff' }}>REST API</p>
            <h1 className="mb-4 text-4xl font-black tracking-tight">API Reference</h1>
            <p className="mb-6 max-w-xl text-sm leading-relaxed" style={{ color: '#607068' }}>
              Query any area in Brazil across 20+ data layers — vegetation, soil, climate, compliance, productivity, logistics, and more. Every endpoint supports three location modes in descending order of precision.
            </p>

            {/* Query modes explainer */}
            <div className="mb-8 rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,.07)' }}>
              {[
                {
                  mode: 'taxid', priority: '① Best',
                  title: 'TAX ID',
                  desc: 'Uses the property\'s official tax identifier. Unlocks legal, registry, and coherence layers. Highest precision.',
                  example: '?tax_id=MT-5107909-A1B2C3...',
                },
                {
                  mode: 'polygon', priority: '② Good',
                  title: 'GeoJSON Polygon',
                  desc: 'Send a GeoJSON Polygon or MultiPolygon body. Ideal when you have a digitized boundary but no TAX ID.',
                  example: '{ "polygon": { "type": "Polygon", "coordinates": [...] } }',
                },
                {
                  mode: 'latlng', priority: '③ Fallback',
                  title: 'Lat / Lng coordinates',
                  desc: 'A single point lookup. The API buffers to the nearest 500m cell. Lowest spatial precision — use TAX ID or polygon when available.',
                  example: '?lat=-12.5431&lng=-55.7218',
                },
              ].map((row, i) => {
                const v = MODE_LABELS[row.mode];
                return (
                  <div key={row.mode} className="flex items-start gap-5 px-6 py-5 text-sm"
                    style={{
                      background: i % 2 === 0 ? '#0b1418' : 'transparent',
                      borderTop: i > 0 ? '1px solid rgba(255,255,255,.05)' : 'none',
                    }}>
                    <div className="shrink-0 pt-0.5">
                      <span className="rounded px-2 py-0.5 text-[9px] font-black"
                        style={{ background: v.bg, color: v.color }}>{v.label}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: '#607068' }}>{row.priority}</span>
                        <span className="font-bold">{row.title}</span>
                      </div>
                      <p className="text-xs mb-2" style={{ color: '#607068' }}>{row.desc}</p>
                      <code className="text-[10px] break-all" style={{ color: '#3ddc84', fontFamily: 'ui-monospace,monospace' }}>{row.example}</code>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3">
              {[
                { t: 'REST · JSON',    s: 'Standard HTTP endpoints' },
                { t: 'X-API-Key',      s: 'Simple key-based auth'   },
                { t: '<200ms p50',     s: 'Cached layer responses'   },
                { t: '100% Brazil',    s: 'Any registered property' },
              ].map(f => (
                <div key={f.t} className="rounded-xl px-4 py-3 text-xs"
                  style={{ background: '#0b1418', border: '1px solid rgba(255,255,255,.07)' }}>
                  <span className="font-bold">{f.t}</span>
                  <span className="ml-2" style={{ color: '#607068' }}>{f.s}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Endpoints */}
          {endpoints.map((ep, i) => {
            const mc = MC[ep.method];
            const prevSection = i > 0 ? endpoints[i - 1].section : null;
            return (
              <div key={ep.path}>
                {ep.section !== prevSection && (
                  <div className="px-10 pt-10 pb-2">
                    <p className="text-[9px] font-black uppercase tracking-widest" style={{ color: '#607068' }}>{ep.section}</p>
                  </div>
                )}
                <div
                  id={`ep-${slugify(ep.path)}`}
                  ref={el => { rowRefs.current[i] = el; }}
                  className="scroll-mt-16 px-10 py-8 border-b transition-colors"
                  style={{
                    borderColor: 'rgba(255,255,255,.07)',
                    background: i === activeIdx ? 'rgba(255,255,255,.015)' : 'transparent',
                  }}>

                  {/* Method + path */}
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <span className="rounded px-2.5 py-1 text-[10px] font-black uppercase tracking-wider"
                      style={{ background: mc.bg, border: `1px solid ${mc.border}`, color: mc.text }}>
                      {ep.method}
                    </span>
                    <code className="text-sm font-bold" style={{ color: '#e6ece6', fontFamily: 'ui-monospace,monospace' }}>
                      {BASE}{ep.path}
                    </code>
                  </div>

                  <h2 className="mb-2 text-lg font-black">{ep.title}</h2>
                  <p className="mb-4 max-w-lg text-sm leading-relaxed" style={{ color: '#607068' }}>{ep.desc}</p>

                  {/* Query mode badges */}
                  <div className="mb-6 flex items-center gap-2 flex-wrap">
                    <span className="text-[9px] font-black uppercase tracking-widest mr-1" style={{ color: '#607068' }}>Accepts:</span>
                    {ep.modes.map(m => {
                      const v = MODE_LABELS[m];
                      return (
                        <span key={m} className="rounded px-2 py-0.5 text-[9px] font-black"
                          style={{ background: v.bg, color: v.color, border: `1px solid ${v.color}22` }}>
                          {v.label}
                        </span>
                      );
                    })}
                    {ep.car_only && (
                      <span className="ml-1 text-[10px]" style={{ color: '#f5a623' }}>
                        · requires TAX ID for legal/registry data
                      </span>
                    )}
                  </div>

                  {/* Params */}
                  {ep.params.length > 0 && (
                    <>
                      <p className="mb-3 text-[10px] font-black uppercase tracking-widest" style={{ color: '#607068' }}>Parameters</p>
                      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,.07)' }}>
                        {ep.params.map((p, pi) => (
                          <div key={p.name} className="flex items-start gap-4 px-5 py-3 text-xs"
                            style={{
                              background: pi % 2 === 0 ? '#0b1418' : 'transparent',
                              borderTop: pi > 0 ? '1px solid rgba(255,255,255,.05)' : 'none',
                            }}>
                            <code className="w-28 shrink-0 font-bold" style={{ color: '#e6ece6', fontFamily: 'ui-monospace,monospace' }}>{p.name}</code>
                            <span className="w-20 shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold self-start"
                              style={{ background: 'rgba(0,212,255,.07)', color: '#00d4ff' }}>{p.type}</span>
                            {p.required
                              ? <span className="w-16 shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold self-start"
                                  style={{ background: 'rgba(245,166,35,.07)', color: '#f5a623' }}>required</span>
                              : <span className="w-16 shrink-0 text-[9px]" style={{ color: '#607068' }}>optional</span>}
                            <span style={{ color: '#607068' }}>{p.desc}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {/* CTA */}
          <div className="px-10 py-16 text-center">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest" style={{ color: '#3ddc84' }}>Ready to integrate?</p>
            <h3 className="mb-3 text-2xl font-black">Get your API key</h3>
            <p className="mx-auto mb-6 max-w-sm text-sm" style={{ color: '#607068' }}>
              Contact us to request early access and receive your credentials.
            </p>
            <a href="mailto:contato@credicrops.com"
              className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-black uppercase tracking-wider transition-all hover:opacity-90"
              style={{ background: '#3ddc84', color: '#000' }}>
              Request Access <ArrowRight className="size-4" />
            </a>
          </div>
        </main>

        {/* ── Right panel: synced responses ── */}
        <aside className="hidden xl:flex flex-col w-[420px] shrink-0 sticky top-14 h-[calc(100vh-56px)] overflow-hidden py-8 px-6">

          {/* curl example */}
          <div className="mb-5 shrink-0 rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,.07)' }}>
            <div className="flex items-center justify-between px-4 py-2.5"
              style={{ background: '#070d12', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
              <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: '#607068' }}>Request example</span>
              <div className="flex items-center gap-2">
                <span className="rounded px-1.5 py-0.5 text-[8px] font-black"
                  style={{ background: 'rgba(61,220,132,.08)', color: '#3ddc84' }}>TAX ID</span>
                <span className="text-[9px]" style={{ color: '#607068' }}>curl</span>
              </div>
            </div>
            <pre className="p-4 text-[11px] leading-relaxed overflow-x-auto"
              style={{ background: '#020608', color: '#607068', fontFamily: 'ui-monospace,monospace' }}>
{`curl "${BASE}/property\\
  ?tax_id=MT-5107909-A1B2C3" \\
  -H "X-API-Key: YOUR_KEY"`}
            </pre>
          </div>

          {/* Polygon example */}
          <div className="mb-5 shrink-0 rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,.07)' }}>
            <div className="flex items-center justify-between px-4 py-2.5"
              style={{ background: '#070d12', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
              <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: '#607068' }}>Polygon query</span>
              <span className="rounded px-1.5 py-0.5 text-[8px] font-black"
                style={{ background: 'rgba(0,212,255,.08)', color: '#00d4ff' }}>Polygon</span>
            </div>
            <pre className="p-4 text-[11px] leading-relaxed overflow-x-auto"
              style={{ background: '#020608', color: '#607068', fontFamily: 'ui-monospace,monospace' }}
              dangerouslySetInnerHTML={{ __html: json(`{
  "polygon": {
    "type": "Polygon",
    "coordinates": [[[
      -55.72, -12.54
    ]]]
  }
}`) }} />
          </div>

          {/* Active response */}
          <div className="flex-1 overflow-y-auto flex flex-col gap-3" style={{ scrollbarWidth: 'none' }}>
            {endpoints.map((ep, i) => (
              <div key={ep.path}
                ref={el => { responseRefs.current[i] = el; }}
                className="rounded-xl overflow-hidden shrink-0 transition-all duration-300"
                style={{
                  border: i === activeIdx ? '1px solid rgba(61,220,132,.2)' : '1px solid rgba(255,255,255,.05)',
                  opacity: Math.abs(i - activeIdx) > 2 ? 0.25 : i === activeIdx ? 1 : 0.5,
                  transform: i === activeIdx ? 'scale(1)' : 'scale(0.98)',
                }}>
                <div className="flex items-center justify-between px-4 py-2.5"
                  style={{
                    background: i === activeIdx ? '#0a1a0f' : '#070d12',
                    borderBottom: '1px solid rgba(255,255,255,.07)',
                  }}>
                  <div className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full"
                      style={{ background: i === activeIdx ? '#3ddc84' : '#607068' }} />
                    <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: '#607068' }}>200 OK</span>
                  </div>
                  <span className="text-[9px] font-mono truncate max-w-[180px]" style={{ color: '#607068' }}>
                    {ep.path}
                  </span>
                </div>
                <pre className="p-4 text-[11px] leading-relaxed overflow-x-auto"
                  style={{ background: '#020608', fontFamily: 'ui-monospace,monospace' }}
                  dangerouslySetInnerHTML={{ __html: json(ep.response) }} />
              </div>
            ))}
          </div>
        </aside>
      </div>

      <footer className="px-6 py-5 text-center text-[11px]"
        style={{ borderTop: '1px solid rgba(255,255,255,.07)', color: '#607068' }}>
        Credicrops API · v1 ·{' '}
        <a href="/" className="hover:text-white transition-colors">Back to home</a>
      </footer>
    </div>
  );
}
