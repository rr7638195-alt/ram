import { useMemo, useState } from 'react';
import { AlertThresholds, HeartRateReading } from '../types';
import {
  formatTimeOnly,
  getHeartRateStatus,
  getStatusStyles,
  isSameDay,
} from '../data/defaults';

interface HistoryChartsProps {
  readings: HeartRateReading[];
  thresholds: AlertThresholds;
}

type HistoryChartTab = 'daily' | 'weekly';

export function HistoryCharts({ readings, thresholds }: HistoryChartsProps) {
  const [tab, setTab] = useState<HistoryChartTab>('daily');
  const [hoveredDailyIdx, setHoveredDailyIdx] = useState<number | null>(null);
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);

  const dailyData = useMemo(() => {
    const now = new Date();
    const today = readings
      .filter((r) => isSameDay(new Date(r.timestamp), now))
      .sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
      );
    return today;
  }, [readings]);

  const weeklyData = useMemo(() => {
    const days: {
      key: string;
      label: string;
      fullDate: string;
      count: number;
      min: number | null;
      max: number | null;
      avg: number | null;
    }[] = [];

    for (let i = 6; i >= 0; i--) {
      const target = new Date();
      target.setHours(0, 0, 0, 0);
      target.setDate(target.getDate() - i);

      const matches = readings.filter((r) =>
        isSameDay(new Date(r.timestamp), target),
      );
      const vals = matches.map((m) => m.bpm);
      days.push({
        key: target.toISOString().slice(0, 10),
        label:
          i === 0
            ? 'Today'
            : target.toLocaleDateString('en-US', { weekday: 'short' }),
        fullDate: target.toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
        }),
        count: matches.length,
        min: vals.length ? Math.min(...vals) : null,
        max: vals.length ? Math.max(...vals) : null,
        avg: vals.length
          ? Math.round(vals.reduce((acc, v) => acc + v, 0) / vals.length)
          : null,
      });
    }
    return days;
  }, [readings]);

  // Daily chart geometry
  const W = 680;
  const H = 220;
  const padL = 40;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const dailyBounds = useMemo(() => {
    if (dailyData.length === 0) {
      return { minY: 45, maxY: 115, ticks: [110, 90, 70, 50] };
    }
    const vals = dailyData.map((r) => r.bpm);
    const low = Math.max(30, Math.floor((Math.min(...vals) - 10) / 5) * 5);
    const high = Math.max(low + 20, Math.ceil((Math.max(...vals) + 10) / 5) * 5);
    const step = (high - low) / 3;
    return {
      minY: low,
      maxY: high,
      ticks: [
        Math.round(high),
        Math.round(low + step * 2),
        Math.round(low + step),
        Math.round(low),
      ],
    };
  }, [dailyData]);

  const dailyPoints = useMemo(() => {
    return dailyData.map((reading, i) => {
      const x =
        dailyData.length === 1
          ? padL + innerW / 2
          : padL + (i / (dailyData.length - 1)) * innerW;
      const y =
        padT +
        innerH -
        ((reading.bpm - dailyBounds.minY) /
          (dailyBounds.maxY - dailyBounds.minY || 1)) *
          innerH;
      return { x, y, reading };
    });
  }, [dailyData, dailyBounds, innerW, innerH]);

  const dailyPath = useMemo(() => {
    if (dailyPoints.length < 2) return '';
    let d = `M ${dailyPoints[0].x} ${dailyPoints[0].y}`;
    for (let i = 0; i < dailyPoints.length - 1; i++) {
      const p0 = dailyPoints[i];
      const p1 = dailyPoints[i + 1];
      const midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }, [dailyPoints]);

  const dailyArea = useMemo(() => {
    if (dailyPoints.length < 2) return '';
    const first = dailyPoints[0];
    const last = dailyPoints[dailyPoints.length - 1];
    return `${dailyPath} L ${last.x} ${padT + innerH} L ${first.x} ${padT + innerH} Z`;
  }, [dailyPath, dailyPoints, innerH]);

  // Weekly chart geometry
  const weeklyBounds = useMemo(() => {
    const all = weeklyData.flatMap((d) =>
      d.min !== null && d.max !== null ? [d.min, d.max] : [],
    );
    if (all.length === 0) {
      return { minY: 45, maxY: 115, ticks: [110, 90, 70, 50] };
    }
    const low = Math.max(30, Math.floor((Math.min(...all) - 10) / 5) * 5);
    const high = Math.max(low + 25, Math.ceil((Math.max(...all) + 10) / 5) * 5);
    const step = (high - low) / 3;
    return {
      minY: low,
      maxY: high,
      ticks: [
        Math.round(high),
        Math.round(low + step * 2),
        Math.round(low + step),
        Math.round(low),
      ],
    };
  }, [weeklyData]);

  // Summary metrics for active tab
  const summary = useMemo(() => {
    const vals =
      tab === 'daily'
        ? dailyData.map((r) => r.bpm)
        : readings
            .filter((r) => {
              const t = new Date(r.timestamp).getTime();
              return t >= Date.now() - 7 * 24 * 60 * 60 * 1000;
            })
            .map((r) => r.bpm);
    if (vals.length === 0) {
      return { count: 0, avg: null, min: null, max: null };
    }
    return {
      count: vals.length,
      avg: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
      min: Math.min(...vals),
      max: Math.max(...vals),
    };
  }, [tab, dailyData, readings]);

  return (
    <div className="pg-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[16px] font-semibold text-[#eef6f8]">
            {tab === 'daily' ? 'Daily heart rate trend' : 'Weekly range summary'}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[#7f9aa6]">
            {tab === 'daily'
              ? "Today's saved simulated, manual, and band readings"
              : '7-day minimum, average, and maximum BPM per day'}
          </p>
        </div>

        {/* Segmented Daily / Weekly switch */}
        <div
          className="inline-flex items-center gap-1 rounded-xl border border-[#82b4c8]/18 bg-[#0b1822] p-1 shrink-0 self-start sm:self-auto"
          role="tablist"
          aria-label="Chart period"
        >
          {(['daily', 'weekly'] as HistoryChartTab[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => {
                setTab(key);
                setHoveredDailyIdx(null);
                setHoveredDayIdx(null);
              }}
              className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === key
                  ? 'bg-[#5be3c8]/18 text-[#5be3c8]'
                  : 'text-[#7f9aa6] hover:text-[#eef6f8]'
              }`}
            >
              {key === 'daily' ? 'Daily' : 'Weekly'}
            </button>
          ))}
        </div>
      </div>

      {/* Quick period stats */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#82b4c8]/10 bg-[#0b1822]/60 px-3.5 py-2.5">
          <p className="text-[11px] text-[#6e8997]">Readings</p>
          <p className="mt-0.5 font-mono text-[16px] font-semibold text-[#eef6f8] tabular-nums">
            {summary.count}
          </p>
        </div>
        <div className="rounded-xl border border-[#82b4c8]/10 bg-[#0b1822]/60 px-3.5 py-2.5">
          <p className="text-[11px] text-[#6e8997]">Average</p>
          <p className="mt-0.5 font-mono text-[16px] font-semibold text-[#5be3c8] tabular-nums">
            {summary.avg !== null ? `${summary.avg} BPM` : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-[#82b4c8]/10 bg-[#0b1822]/60 px-3.5 py-2.5">
          <p className="text-[11px] text-[#6e8997]">Lowest</p>
          <p className="mt-0.5 font-mono text-[16px] font-semibold text-[#67c4f5] tabular-nums">
            {summary.min !== null ? `${summary.min} BPM` : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-[#82b4c8]/10 bg-[#0b1822]/60 px-3.5 py-2.5">
          <p className="text-[11px] text-[#6e8997]">Highest</p>
          <p className="mt-0.5 font-mono text-[16px] font-semibold text-[#f0b45b] tabular-nums">
            {summary.max !== null ? `${summary.max} BPM` : '—'}
          </p>
        </div>
      </div>

      {/* Chart viewport */}
      <div className="relative mt-5">
        {tab === 'daily' ? (
          dailyPoints.length === 0 ? (
            <div className="flex h-[220px] items-center justify-center rounded-xl border border-dashed border-[#82b4c8]/15 bg-[#0b1822]/40 text-[13px] text-[#7f9aa6]">
              No readings recorded today yet. Switch to Weekly or add a reading.
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="h-[220px] w-full overflow-visible"
              onMouseLeave={() => setHoveredDailyIdx(null)}
              role="img"
              aria-label="Daily heart rate chart"
            >
              <defs>
                <linearGradient id="pgDailyArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5be3c8" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#5be3c8" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {dailyBounds.ticks.map((tick) => {
                const y =
                  padT +
                  innerH -
                  ((tick - dailyBounds.minY) /
                    (dailyBounds.maxY - dailyBounds.minY || 1)) *
                    innerH;
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      x2={W - padR}
                      y1={y}
                      y2={y}
                      stroke="rgba(130, 180, 200, 0.1)"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#64808e] text-[10.5px] font-mono"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {dailyArea && <path d={dailyArea} fill="url(#pgDailyArea)" />}
              {dailyPath && (
                <path
                  d={dailyPath}
                  fill="none"
                  stroke="#5be3c8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}

              {dailyPoints.map((pt, idx) => {
                const active = hoveredDailyIdx === idx;
                return (
                  <g key={pt.reading.id}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={active ? 6 : 3.5}
                      fill={active ? '#5be3c8' : '#0b1822'}
                      stroke="#5be3c8"
                      strokeWidth="2"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="18"
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredDailyIdx(idx)}
                    />
                    {(dailyPoints.length <= 7 ||
                      idx === 0 ||
                      idx === dailyPoints.length - 1 ||
                      idx % Math.ceil(dailyPoints.length / 5) === 0) && (
                      <text
                        x={pt.x}
                        y={H - 8}
                        textAnchor="middle"
                        className="fill-[#64808e] text-[10.5px] font-mono"
                      >
                        {formatTimeOnly(pt.reading.timestamp)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          )
        ) : (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-[220px] w-full overflow-visible"
            onMouseLeave={() => setHoveredDayIdx(null)}
            role="img"
            aria-label="Weekly heart rate range chart"
          >
            {weeklyBounds.ticks.map((tick) => {
              const y =
                padT +
                innerH -
                ((tick - weeklyBounds.minY) /
                  (weeklyBounds.maxY - weeklyBounds.minY || 1)) *
                  innerH;
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={W - padR}
                    y1={y}
                    y2={y}
                    stroke="rgba(130, 180, 200, 0.1)"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-[#64808e] text-[10.5px] font-mono"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {weeklyData.map((day, i) => {
              const colW = innerW / 7;
              const cx = padL + colW * i + colW / 2;
              const isHovered = hoveredDayIdx === i;
              const toY = (val: number) =>
                padT +
                innerH -
                ((val - weeklyBounds.minY) /
                  (weeklyBounds.maxY - weeklyBounds.minY || 1)) *
                  innerH;

              const hasData =
                day.min !== null && day.max !== null && day.avg !== null;
              const yTop = hasData ? toY(day.max!) : padT + innerH;
              const yBot = hasData ? toY(day.min!) : padT + innerH;
              const yAvg = hasData ? toY(day.avg!) : padT + innerH;
              const barH = Math.max(8, yBot - yTop);

              return (
                <g
                  key={day.key}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredDayIdx(i)}
                >
                  <rect
                    x={cx - colW * 0.38}
                    y={padT}
                    width={colW * 0.76}
                    height={innerH}
                    rx="10"
                    fill={isHovered ? 'rgba(91, 227, 200, 0.06)' : 'transparent'}
                  />

                  {hasData ? (
                    <>
                      {/* Range capsule bar (min–max) */}
                      <rect
                        x={cx - 12}
                        y={yTop}
                        width="24"
                        height={barH}
                        rx="12"
                        fill={
                          isHovered
                            ? 'rgba(91, 227, 200, 0.42)'
                            : 'rgba(91, 227, 200, 0.24)'
                        }
                        stroke="#5be3c8"
                        strokeOpacity={isHovered ? '0.9' : '0.45'}
                        strokeWidth="1.2"
                      />
                      {/* Average BPM marker dot */}
                      <circle
                        cx={cx}
                        cy={yAvg}
                        r={isHovered ? 5.5 : 4.5}
                        fill="#eef6f8"
                        stroke="#09131c"
                        strokeWidth="2"
                      />
                    </>
                  ) : (
                    <line
                      x1={cx - 10}
                      x2={cx + 10}
                      y1={padT + innerH - 4}
                      y2={padT + innerH - 4}
                      stroke="rgba(130, 180, 200, 0.25)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  )}

                  <text
                    x={cx}
                    y={H - 8}
                    textAnchor="middle"
                    className={`text-[11px] font-medium ${
                      i === 6 ? 'fill-[#5be3c8]' : 'fill-[#7f9aa6]'
                    }`}
                  >
                    {day.label}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        {/* Daily tooltip */}
        {tab === 'daily' &&
          hoveredDailyIdx !== null &&
          dailyPoints[hoveredDailyIdx] &&
          (() => {
            const pt = dailyPoints[hoveredDailyIdx];
            const st = getHeartRateStatus(pt.reading.bpm, thresholds);
            const styles = getStatusStyles(st);
            const leftPct = Math.min(84, Math.max(16, (pt.x / W) * 100));
            return (
              <div
                className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 rounded-xl border border-[#82b4c8]/25 bg-[#0c1a25]/95 px-3 py-2 shadow-xl backdrop-blur-sm"
                style={{ left: `${leftPct}%` }}
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-[13.5px] font-semibold text-[#eef6f8] tabular-nums">
                    {pt.reading.bpm} BPM
                  </span>
                  <span className={`text-[11px] font-medium ${styles.text}`}>
                    {st}
                  </span>
                </div>
                <p className="mt-0.5 text-[10.5px] text-[#7f9aa6] whitespace-nowrap">
                  {formatTimeOnly(pt.reading.timestamp)} · {pt.reading.source}
                </p>
              </div>
            );
          })()}

        {/* Weekly tooltip */}
        {tab === 'weekly' &&
          hoveredDayIdx !== null &&
          weeklyData[hoveredDayIdx] &&
          (() => {
            const day = weeklyData[hoveredDayIdx];
            const leftPct = Math.min(
              84,
              Math.max(16, ((padL + (innerW / 7) * (hoveredDayIdx + 0.5)) / W) * 100),
            );
            return (
              <div
                className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 rounded-xl border border-[#82b4c8]/25 bg-[#0c1a25]/95 px-3 py-2 shadow-xl backdrop-blur-sm whitespace-nowrap"
                style={{ left: `${leftPct}%` }}
              >
                <p className="text-[11.5px] font-semibold text-[#eef6f8]">
                  {day.label} ({day.fullDate})
                </p>
                {day.avg !== null ? (
                  <p className="mt-0.5 font-mono text-[11px] text-[#8ea7b3] tabular-nums">
                    Avg <span className="text-[#5be3c8] font-semibold">{day.avg}</span> ·{' '}
                    {day.min}–{day.max} BPM · {day.count} saved
                  </p>
                ) : (
                  <p className="mt-0.5 text-[11px] text-[#7f9aa6]">No readings</p>
                )}
              </div>
            );
          })()}
      </div>
    </div>
  );
}
