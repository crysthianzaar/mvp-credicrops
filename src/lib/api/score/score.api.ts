import type { ScoreReportDetails, ScoreReportsResponse } from '@/lib/types/score-report';

const BASE = '/api/proxy';

export type ScoreReportStreamInput = ({
  car: string;
  lat?: never;
  lng?: never;
  geojson?: never;
} | {
  lat: number;
  lng: number;
  car?: never;
  geojson?: never;
} | {
  geojson: string; // serialised GeoJSON
  car?: never;
  lat?: never;
  lng?: never;
}) & {
  plantedAreaHa: number;
  crop: string;
} | null;

export const getScoreReportStreamUrl = (input: NonNullable<ScoreReportStreamInput>) => {
  const qs = new URLSearchParams({
    plantedAreaHa: String(input.plantedAreaHa),
    crop: input.crop,
  });
  if (input.car) qs.set('car', input.car);
  if (input.lat !== undefined) qs.set('lat', String(input.lat));
  if (input.lng !== undefined) qs.set('lng', String(input.lng));
  if (input.geojson) qs.set('geojson', input.geojson);
  return `${BASE}/score/report/stream?${qs}`;
};

export const fetchScoreReports = async (params: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<ScoreReportsResponse> => {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.search) qs.set('search', params.search);

  const res = await fetch(`${BASE}/score/reports?${qs}`);
  if (!res.ok) throw new Error(`Falha ao buscar relatórios: ${res.status}`);
  return res.json() as Promise<ScoreReportsResponse>;
};

export const fetchScoreReportById = async (id: string): Promise<ScoreReportDetails> => {
  const res = await fetch(`${BASE}/score/reports/${id}`);
  if (!res.ok) throw new Error(`Relatório não encontrado: ${res.status}`);
  return res.json() as Promise<ScoreReportDetails>;
};

export const deleteScoreReport = async (id: string): Promise<void> => {
  const res = await fetch(`${BASE}/score/reports/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`Falha ao deletar: ${res.status}`);
};
