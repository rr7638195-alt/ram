import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AlertThresholds, HeartRateReading } from '../types';
import {
  formatReadingDateTime,
  formatTimeOnly,
  getHeartRateStatus,
  getStatusStyles,
  isSameDay,
} from '../data/defaults';

export type ChartRange = 'today' | 'week' | 'all';

interface HeartRateChartProps {
  readings: HeartRateReading[];
  thresholds: AlertThresholds;
  range: ChartRange;
  onRangeChange: (range: ChartRange) => void;
}

const RANGE_LABELS: Record<ChartRange, string> = {
  today: 'Today',
  week: 'Last 7 days',
  all: 'All readings',
};

export function HeartRateChart({
  readings,
  thresholds,
  range,
  onRangeChange,
}: HeartRateChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const now = new Date();
    const sorted = [...readings].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );
    if (range === 'today') {
      return sorted.filter((r) => isSameDay(new Date(r.timestamp), now));
    }
    if (range === 'week') {
      const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
      return sorted.filter((r) => new Date(r.timestamp).getTime() >= weekAgo);
    }
    return sorted;
  }, [readings, range]);

  const width = 560;
  const height = 220;
  const padLeft = 36;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const { minY, maxY, ticks } = useMemo(() => {
    if (filtered.length === 0) {
      return { minY: 45, maxY: 115, ticks: [110, 90, 70, 50] };
    }
    const vals = filtered.map((r) => r.bpm);
    const dataMin = Math.min(...vals);
    const dataMax = Math.max(...vals);
    const low = Math.max(30, Math.floor((dataMin - 10) / 5) * 5);
    const high = Math.max(low + 20, Math.ceil((dataMax + 10) / 5) * 5);
    const step = (high - low) / 3;
    const t = [
      Math.round(high),
      Math.round(low + step * 2),
      Math.round(low + step),
      Math.round(low),
    ];
    return { minY: low, maxY: high, ticks: t };
  }, [filtered]);

  const points = useMemo(() => {
    if (filtered.length === 0) return [];
    return filtered.map((reading, i) => {
      const x =
        filtered.length === 1
          ? padLeft + innerW / 2
          : padLeft + (i / (filtered.length - 1)) * innerW;
      const ratio = (reading.bpm - minY) / (maxY - minY || 1);
      const y = padTop + innerH - ratio * innerH;
      return { x, y, reading };
    });
  }, [filtered, minY, maxY, innerW, innerH]);

  const linePath = useMemo(() => {
    if (points.length === 0) return '';
    if (points.length === 1) {
      return `M ${points[0].x} ${points[0].y}`;
    }
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }, [points]);

  const areaPath = useMemo(() => {
    if (points.length < 2) return '';
    const last = points[points.length - 1];
    const first = points[0];
    const bottomY = padTop + innerH;
    return `${linePath} L ${last.x} ${bottomY} L ${first.x} ${bottomY} Z`;
  }, [linePath, points, innerH]);

  const activePoint =
    hoveredIdx !== null && points[hoveredIdx] ? points[hoveredIdx] : null;

  const xLabelIndices = useMemo(() => {
    if (points.length === 0) return [];
    if (points.length <= 4) return points.map((_, i) => i);
    const step = (points.length - 1) / 3;
    return [0, Math.round(step), Math.round(step * 2), points.length - 1];
  }, [points]);

  return (
    <div className="pg-card flex flex-col justify-between rounded-2xl p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[16px] font-semibold text-[#eef6f8]">
            Heart rate overview
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[#7f9aa6]">
            Your recent readings over time
          </p>
        </div>

        <div className="relative shrink-0">
          <select
            aria-label="Chart time range"
            value={range}
            onChange={(e) => {
              setHoveredIdx(null);
              onRangeChange(e.target.value as ChartRange);
            }}
            className="appearance-none rounded-lg border border-[#82b4c8]/20 bg-[#0d1c27] py-1.5 pl-3 pr-8 text-[12.5px] font-medium text-[#d4e5ec] transition-colors hover:border-[#5be3c8]/40 focus:border-[#5be3c8] focus:outline-none cursor-pointer"
          >
            {(Object.keys(RANGE_LABELS) as ChartRange[]).map((key) => (
              <option key={key} value={key} className="bg-[#0d1c27]">
                {RANGE_LABELS[key]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7f9aa6]" />
        </div>
      </div>

      {/* SVG chart viewport */}
      <div className="relative mt-5 w-full">
        {filtered.length === 0 ? (
          <div className="flex h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[#82b4c8]/15 bg-[#0b1721]/40 text-center px-4">
            <p className="text-[13.5px] font-medium text-[#b9ced6]">
              No readings recorded for {RANGE_LABELS[range].toLowerCase()}
            </p>
            <p className="mt-1 text-[12px] text-[#6d8794]">
              Turn on live monitoring or add a manual reading to plot your trend.
            </p>
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-[220px] w-full overflow-visible"
            onMouseLeave={() => setHoveredIdx(null)}
            role="img"
            aria-label="Heart rate trend line chart"
          >
            <defs>
              <linearGradient id="pgAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5be3c8" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#5be3c8" stopOpacity="0.01" />
              </linearGradient>
              <filter id="pgGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Horizontal grid lines + Y labels */}
            {ticks.map((tick) => {
              const ratio = (tick - minY) / (maxY - minY || 1);
              const y = padTop + innerH - ratio * innerH;
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    x2={width - padRight}
                    y1={y}
                    y2={y}
                    stroke="rgba(130, 180, 200, 0.1)"
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-[#64808e] text-[10.5px] font-mono"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Area fill */}
            {areaPath && <path d={areaPath} fill="url(#pgAreaGrad)" />}

            {/* Main smooth line */}
            {points.length >= 2 && (
              <path
                d={linePath}
                fill="none"
                stroke="#5be3c8"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#pgGlow)"
              />
            )}

            {/* Hover vertical guide */}
            {activePoint && (
              <line
                x1={activePoint.x}
                x2={activePoint.x}
                y1={padTop}
                y2={padTop + innerH}
                stroke="rgba(91, 227, 200, 0.3)"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            )}

            {/* Data point markers */}
            {points.map((pt, i) => {
              const isHovered = hoveredIdx === i;
              return (
                <g key={pt.reading.id}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 6 : 3.5}
                    fill={isHovered ? '#5be3c8' : '#0b1822'}
                    stroke="#5be3c8"
                    strokeWidth={isHovered ? 2.5 : 2}
                    className="transition-all duration-100"
                  />
                  {/* Generous hover hit target */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="18"
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(i)}
                    onFocus={() => setHoveredIdx(i)}
                    tabIndex={0}
                    aria-label={`${pt.reading.bpm} BPM at ${formatReadingDateTime(pt.reading.timestamp)}`}
                  />
                </g>
              );
            })}

            {/* X axis labels */}
            {xLabelIndices.map((idx) => {
              const pt = points[idx];
              if (!pt) return null;
              const label =
                range === 'today'
                  ? formatTimeOnly(pt.reading.timestamp)
                  : new Date(pt.reading.timestamp).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                    });
              return (
                <text
                  key={`${pt.reading.id}-x`}
                  x={pt.x}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-[#64808e] text-[10.5px] font-mono"
                >
                  {label}
                </text>
              );
            })}
          </svg>
        )}

        {/* Tooltip */}
        {activePoint && (() => {
          const status = getHeartRateStatus(activePoint.reading.bpm, thresholds);
          const styles = getStatusStyles(status);
          const leftPct = Math.min(82, Math.max(18, (activePoint.x / width) * 100));
          return (
            <div
              className="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 rounded-xl border border-[#82b4c8]/25 bg-[#0c1a25]/95 px-3 py-2 shadow-xl backdrop-blur-sm"
              style={{ left: `${leftPct}%` }}
            >
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[14px] font-semibold text-[#eef6f8] tabular-nums">
                  {activePoint.reading.bpm} BPM
                </span>
                <span className={`text-[11px] font-medium ${styles.text}`}>
                  {status}
                </span>
              </div>
              <p className="mt-0.5 text-[10.5px] text-[#7f9aa6] whitespace-nowrap">
                {formatReadingDateTime(activePoint.reading.timestamp)} ·{' '}
                {activePoint.reading.source}
              </p>
            </div>
          );
        })()}
      </div>

      {/* Footer legend */}
      <div className="mt-3 flex items-center justify-between border-t border-[#82b4c8]/8 pt-3 text-[12px]">
        <div className="flex items-center gap-2 text-[#8ea7b3]">
          <span className="h-2 w-2 rounded-full bg-[#5be3c8]" />
          <span>Heart rate</span>
        </div>
        <span className="font-mono text-[11px] tracking-wider text-[#64808e]">
          BPM
        </span>
      </div>
    </div>
  );
}
