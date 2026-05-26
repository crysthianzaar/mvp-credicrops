'use client';

import { useDeleteScoreReportMutation, useScoreReportsQuery } from '@/lib/api/score';
import { BarChart2Icon, Loader2Icon, PlusIcon, SearchIcon, Trash2Icon, XCircleIcon } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const RISK_COLORS: Record<string, string> = {
  compliant: '#3ddc84', attention: '#f5a623', nonCompliant: '#ff4d4d', critical: '#ff4d4d'
};

function formatDate(val: unknown): string {
  if (!val) return '—';
  try {
    return new Date(String(val)).toLocaleDateString('en-US', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  } catch {
    return '—';
  }
}

export function ReportsScreen() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PER_PAGE = 20;

  const { data, isLoading, isError } = useScoreReportsQuery({ page, perPage: PER_PAGE, search: search || undefined });
  const deleteMutation = useDeleteScoreReportMutation();

  return (
    <main className="flex flex-1 flex-col p-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Reports</h1>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--muted)' }}>
            History of generated analyses.
            {data ? ` ${data.total} report${data.total !== 1 ? 's' : ''}.` : ''}
          </p>
        </div>
        <Link href="/app/score-report/new"
          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold uppercase tracking-wider transition-all hover:opacity-80"
          style={{ background: 'var(--green)', color: '#000' }}>
          <PlusIcon className="size-4" /> New Report
        </Link>
      </div>

      {/* Search */}
      <div className="mb-4 flex items-center gap-2 rounded-xl border px-4 py-2.5"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <SearchIcon className="size-4 shrink-0" style={{ color: 'var(--muted)' }} />
        <input
          type="search"
          placeholder="Search by Tax ID code…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="flex-1 bg-transparent text-sm outline-none"
          style={{ color: 'var(--fg)' }}
        />
      </div>

      {/* States */}
      {isLoading && (
        <div className="flex items-center justify-center py-24">
          <Loader2Icon className="size-8 animate-spin" style={{ color: 'var(--muted)' }} />
        </div>
      )}
      {isError && (
        <div className="flex flex-col items-center gap-3 py-24 text-center">
          <XCircleIcon className="size-8" style={{ color: 'var(--danger)' }} />
          <p style={{ color: 'var(--muted)' }}>Failed to load reports.</p>
        </div>
      )}
      {data && data.data.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <BarChart2Icon className="size-10" style={{ color: 'var(--muted)' }} />
          <div>
            <p className="font-semibold">No reports found</p>
            <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
              {search ? 'Try a different search term.' : 'Generate your first report!'}
            </p>
          </div>
          {!search && (
            <Link href="/app/score-report/new"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
              style={{ background: 'var(--green)', color: '#000' }}>
              <PlusIcon className="size-4" /> New Report
            </Link>
          )}
        </div>
      )}

      {data && data.data.length > 0 && (
        <>
          <div className="flex flex-col gap-2">
            {data.data.map(report => {
              const scoreNum = report.scoreTotal;
              const color = scoreNum >= 70 ? '#3ddc84' : scoreNum >= 40 ? '#f5a623' : '#ff4d4d';
              return (
                <div key={report.id} className="card-sat flex items-center gap-4 rounded-xl px-4 py-3">
                  {/* Score badge */}
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: `${color}12`, border: `1px solid ${color}25` }}>
                    <span className="text-sm font-black tabular-nums" style={{ color }}>{scoreNum}</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold truncate">{report.carCode}</span>
                      <span className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase"
                        style={{ background: 'var(--surface-2)', color: 'var(--muted)', border: '1px solid var(--border)' }}>
                        {report.uf}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
                      {formatDate(report.createdAt)}
                    </p>
                  </div>

                  {/* Layer counts */}
                  <div className="hidden sm:flex items-center gap-3 text-xs">
                    <span style={{ color: '#3ddc84' }}>✓ {report.layerStatusCounts.ok}</span>
                    {Number(report.layerStatusCounts.error) > 0 && (
                      <span style={{ color: '#ff4d4d' }}>✗ {report.layerStatusCounts.error}</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 items-center gap-2">
                    <Link href={`/app/score-report/${report.id}`}
                      className="rounded-lg px-3 py-1.5 text-xs font-bold transition-all hover:opacity-80"
                      style={{ background: 'rgba(61,220,132,.1)', color: 'var(--green)', border: '1px solid rgba(61,220,132,.2)' }}>
                      View
                    </Link>
                    <button
                      onClick={() => {
                        if (confirm('Delete this report?')) {
                          deleteMutation.mutate(report.id);
                        }
                      }}
                      className="rounded-lg p-1.5 transition-all hover:opacity-80"
                      style={{ color: 'var(--muted)' }}>
                      <Trash2Icon className="size-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {(data.hasPrev || data.hasNext) && (
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={!data.hasPrev}
                className="rounded-lg px-4 py-2 text-sm font-semibold transition-all disabled:opacity-30"
                style={{ background: 'var(--surface-2)', color: 'var(--fg)', border: '1px solid var(--border)' }}>
                Previous
              </button>
              <span className="text-sm" style={{ color: 'var(--muted)' }}>Page {page}</span>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={!data.hasNext}
                className="rounded-lg px-4 py-2 text-sm font-semibold transition-all disabled:opacity-30"
                style={{ background: 'var(--surface-2)', color: 'var(--fg)', border: '1px solid var(--border)' }}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
