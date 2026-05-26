'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useReducer } from 'react';
import {
  deleteScoreReport,
  fetchScoreReportById,
  fetchScoreReports,
  getScoreReportStreamUrl,
  type ScoreReportStreamInput
} from './score.api';
import type { ScoreReportsResponse } from '@/lib/types/score-report';

export type { ScoreReportStreamInput } from './score.api';

export const REPORTS_QUERY_KEY = ['score-reports'] as const;

export const useScoreReportsQuery = (params: {
  page: number;
  perPage: number;
  search?: string;
}) =>
  useQuery({
    queryKey: [...REPORTS_QUERY_KEY, params],
    queryFn: () => fetchScoreReports({ page: params.page, limit: params.perPage, search: params.search }),
    placeholderData: prev => prev
  });

export const useScoreReportByIdQuery = (id: string) =>
  useQuery({
    queryKey: [...REPORTS_QUERY_KEY, id],
    queryFn: () => fetchScoreReportById(id),
    enabled: !!id,
    staleTime: Infinity
  });

export const useDeleteScoreReportMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteScoreReport(id),
    onSuccess: (_, id) => {
      queryClient.setQueriesData<ScoreReportsResponse>(
        { queryKey: REPORTS_QUERY_KEY },
        cached => {
          if (!cached) return cached;
          return {
            ...cached,
            data: cached.data.filter(r => r.id !== id),
            total: Math.max(0, cached.total - 1)
          };
        }
      );
      void queryClient.invalidateQueries({ queryKey: REPORTS_QUERY_KEY });
    }
  });
};

// ─── SSE streaming types ──────────────────────────────────────────────────────

export type StreamProperty = {
  carCode: string;
  status: string;
  city: string;
  state: string;
  totalAreaHa: number;
  fiscalModules: number;
  registeredAt: string;
  analysisCondition: string;
  centroid: { latitude: number; longitude: number };
  geometryPolygon: Array<[number, number]>;
};

export type LayerStatus = 'pending' | 'ok' | 'error';

export type ScoreReportStreamState = {
  property: StreamProperty | null;
  layers: Record<string, LayerStatus>;
  layerErrors: Record<string, string | undefined>;
  fatalError: string | null;
  connectionLost: boolean;
};

type StreamAction =
  | { type: 'reset' }
  | { type: 'geometry'; property: StreamProperty }
  | { type: 'layer'; name: string; status: 'ok' | 'error'; error?: string }
  | { type: 'connection-lost' }
  | { type: 'fatal-error'; message: string };

const INITIAL: ScoreReportStreamState = {
  property: null,
  layers: {},
  layerErrors: {},
  fatalError: null,
  connectionLost: false
};

function reducer(state: ScoreReportStreamState, action: StreamAction): ScoreReportStreamState {
  switch (action.type) {
    case 'reset': return INITIAL;
    case 'geometry': return { ...state, property: action.property };
    case 'layer':
      return {
        ...state,
        layers: { ...state.layers, [action.name]: action.status },
        layerErrors:
          action.status === 'error'
            ? { ...state.layerErrors, [action.name]: action.error }
            : state.layerErrors
      };
    case 'connection-lost': return { ...state, connectionLost: true };
    case 'fatal-error': return { ...state, fatalError: action.message };
    default: return state;
  }
}

const REDIRECT_DELAY_MS = 300;

export const useScoreReportStream = (input: ScoreReportStreamInput): ScoreReportStreamState => {
  const router = useRouter();
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const streamUrl = input ? getScoreReportStreamUrl(input) : null;

  useEffect(() => {
    if (!streamUrl) return;
    dispatch({ type: 'reset' });

    const source = new EventSource(streamUrl);
    let redirectTimer: ReturnType<typeof setTimeout> | undefined;
    let closed = false;

    const closeOnce = () => {
      if (closed) return;
      closed = true;
      source.close();
    };

    source.addEventListener('geometry', (e: MessageEvent<string>) => {
      try {
        const { property } = JSON.parse(e.data) as { property: StreamProperty };
        dispatch({ type: 'geometry', property });
      } catch { /* malformed */ }
    });

    source.addEventListener('layer', (e: MessageEvent<string>) => {
      try {
        const { name, status, error } = JSON.parse(e.data) as {
          name: string;
          status: 'ok' | 'error';
          error?: string;
        };
        dispatch({ type: 'layer', name, status, error });
      } catch { /* malformed */ }
    });

    source.addEventListener('report', (e: MessageEvent<string>) => {
      try {
        const { dbId } = JSON.parse(e.data) as { reportId: string; dbId: string };
        closeOnce();
        redirectTimer = setTimeout(() => {
          router.replace(`/app/score-report/${dbId}?from=generation`);
        }, REDIRECT_DELAY_MS);
      } catch {
        dispatch({ type: 'fatal-error', message: 'Falha ao processar conclusão do relatório.' });
        closeOnce();
      }
    });

    source.addEventListener('error', (event: Event) => {
      if (closed) return;
      const me = event as MessageEvent<string | undefined>;
      if (typeof me.data === 'string' && me.data.length > 0) {
        try {
          const { message } = JSON.parse(me.data) as { message: string };
          dispatch({ type: 'fatal-error', message });
        } catch {
          dispatch({ type: 'fatal-error', message: 'Erro durante a geração do relatório.' });
        }
        closeOnce();
        return;
      }
      dispatch({ type: 'connection-lost' });
      closeOnce();
    });

    return () => {
      if (redirectTimer) clearTimeout(redirectTimer);
      closeOnce();
    };
  }, [streamUrl, router]);

  return state;
};
