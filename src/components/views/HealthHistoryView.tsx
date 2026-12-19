import { useMemo, useState } from 'react';
import {
  Download,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  AlertThresholds,
  HeartRateReading,
  HeartRateStatus,
  ReadingSource,
} from '../../types';
import {
  formatReadingDateTime,
  getHeartRateStatus,
  getStatusStyles,
} from '../../data/defaults';
import { HistoryCharts } from '../HistoryCharts';

interface HealthHistoryViewProps {
  readings: HeartRateReading[];
  thresholds: AlertThresholds;
  onOpenManualModal: () => void;
  onDeleteReading: (id: string) => void;
  onClearAll: () => void;
}

export function HealthHistoryView({
  readings,
  thresholds,
  onOpenManualModal,
  onDeleteReading,
  onClearAll,
}: HealthHistoryViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | HeartRateStatus>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | ReadingSource>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...readings]
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      )
      .filter((r) => {
        const status = getHeartRateStatus(r.bpm, thresholds);
        if (statusFilter !== 'All' && status !== statusFilter) return false;
        if (sourceFilter !== 'All' && r.source !== sourceFilter) return false;
        if (q) {
          const hay = `${r.bpm} ${status} ${r.source} ${r.note ?? ''} ${formatReadingDateTime(r.timestamp)}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [readings, thresholds, query, statusFilter, sourceFilter]);

  const handleExportCsv = () => {
    const rows = [
      ['Timestamp', 'BPM', 'Status', 'Source', 'Note'],
      ...filtered.map((r) => [
        r.timestamp,
        String(r.bpm),
        getHeartRateStatus(r.bpm, thresholds),
        r.source,
        (r.note ?? '').replace(/"/g, '""'),
      ]),
    ];
    const csv = rows
      .map((cols) => cols.map((c) => `"${c}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pulse-guard-history.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#eef6f8]">
            Health history
          </h1>
          <p className="mt-1 text-[13.5px] text-[#7f9aa6]">
            {readings.length} saved measurement{readings.length === 1 ? '' : 's'} in this browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#82b4c8]/22 bg-[#132533] px-3.5 py-2 text-[13px] font-semibold text-[#e2eff3] hover:bg-[#193042] disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onOpenManualModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5be3c8] px-4 py-2 text-[13px] font-semibold text-[#07211d] hover:bg-[#70ead2] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add reading</span>
          </button>
        </div>
      </div>

      {/* Daily & Weekly charts */}
      <HistoryCharts readings={readings} thresholds={thresholds} />

      {/* Filters toolbar */}
      <div className="pg-card rounded-2xl p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64808e]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search BPM, note, or date..."
            className="w-full rounded-xl border border-[#82b4c8]/18 bg-[#0b1822] py-2 pl-9 pr-3 text-[13px] text-[#eef6f8] placeholder:text-[#5b7582] focus:border-[#5be3c8] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-[#82b4c8]/14 bg-[#0b1822] p-1">
            {(['All', 'Normal', 'Low', 'Elevated', 'High'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-[#5be3c8]/15 text-[#5be3c8]'
                      : 'text-[#7f9aa6] hover:text-[#eef6f8]'
                  }`}
                >
                  {st}
                </button>
              ),
            )}
          </div>

          <select
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) =>
              setSourceFilter(e.target.value as 'All' | ReadingSource)
            }
            className="rounded-xl border border-[#82b4c8]/18 bg-[#0b1822] px-3 py-2 text-[12.5px] font-medium text-[#d4e5ec] focus:border-[#5be3c8] focus:outline-none cursor-pointer"
          >
            <option value="All">All sources</option>
            <option value="BAND">Wireless band</option>
            <option value="SIMULATED">Simulated</option>
            <option value="MANUAL">Manual</option>
          </select>
        </div>
      </div>

      {/* Readings table */}
      <div className="pg-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#82b4c8]/12 bg-[#0c1a25]/60 text-[11.5px] font-semibold uppercase tracking-wider text-[#6e8997]">
                <th className="px-5 py-3.5">Date &amp; time</th>
                <th className="px-5 py-3.5">Source</th>
                <th className="px-5 py-3.5">Note</th>
                <th className="px-5 py-3.5 text-right">Heart rate</th>
                <th className="px-5 py-3.5 text-right">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#82b4c8]/10 text-[13.5px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-[#7f9aa6]"
                  >
                    No readings match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => {
                  const st = getHeartRateStatus(r.bpm, thresholds);
                  const style = getStatusStyles(st);
                  return (
                    <tr
                      key={r.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-3.5 font-medium text-[#e2eff3] whitespace-nowrap">
                        {formatReadingDateTime(r.timestamp)}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-[11.5px] tracking-wider uppercase whitespace-nowrap ${
                          r.source === 'BAND'
                            ? 'text-[#5be3c8] font-semibold'
                            : 'text-[#7f9aa6]'
                        }`}
                      >
                        {r.source}
                      </td>
                      <td className="px-5 py-3.5 text-[#8aa3af] max-w-[260px] truncate">
                        {r.note || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#eef6f8] tabular-nums whitespace-nowrap">
                        {r.bpm} BPM
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium ${style.bg} ${style.border} ${style.text}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
                          />
                          {st}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteReading(r.id)}
                          aria-label={`Delete ${r.bpm} BPM reading`}
                          className="rounded-lg p-1.5 text-[#6d8794] hover:bg-[#e55d73]/12 hover:text-[#f06d83] transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {readings.length > 0 && (
          <div className="flex items-center justify-between border-t border-[#82b4c8]/10 px-5 py-3 text-[12px] text-[#7f9aa6]">
            <span>
              Showing {filtered.length} of {readings.length} readings
            </span>
            <button
              type="button"
              onClick={onClearAll}
              className="text-[#f06d83] hover:underline underline-offset-4 cursor-pointer"
            >
              Clear history
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
