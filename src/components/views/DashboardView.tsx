import { useMemo } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Bluetooth,
  Calendar,
  Heart,
} from 'lucide-react';
import {
  AlertThresholds,
  BandState,
  EmergencyContact,
  HeartRateReading,
  NavTab,
  UserProfile,
} from '../../types';
import {
  formatReadingDateTime,
  formatTimeOnly,
  getFirstName,
  getGreeting,
  getHeartRateStatus,
  getInitials,
  getStatusStyles,
  isSameDay,
} from '../../data/defaults';
import { ChartRange, HeartRateChart } from '../HeartRateChart';

interface DashboardViewProps {
  profile: UserProfile;
  readings: HeartRateReading[];
  thresholds: AlertThresholds;
  primaryContact: EmergencyContact | null;
  band: BandState;
  demoMode: boolean;
  showDisclaimer?: boolean;
  monitoringActive: boolean;
  currentBpm: number;
  lastUpdatedIso: string;
  chartRange: ChartRange;
  onChartRangeChange: (range: ChartRange) => void;
  onToggleMonitoring: () => void;
  onNavigate: (tab: NavTab) => void;
  onStartAlert: (contact?: EmergencyContact) => void;
}

export function DashboardView({
  profile,
  readings,
  thresholds,
  primaryContact,
  band,
  demoMode,
  showDisclaimer = true,
  monitoringActive,
  currentBpm,
  lastUpdatedIso,
  chartRange,
  onChartRangeChange,
  onToggleMonitoring,
  onNavigate,
  onStartAlert,
}: DashboardViewProps) {
  const todayStats = useMemo(() => {
    const now = new Date();
    const todayReadings = readings.filter((r) =>
      isSameDay(new Date(r.timestamp), now),
    );
    if (todayReadings.length === 0) {
      return { avg: 0, min: null as number | null, max: null as number | null, count: 0 };
    }
    const vals = todayReadings.map((r) => r.bpm);
    const sum = vals.reduce((acc, v) => acc + v, 0);
    return {
      avg: Math.round(sum / vals.length),
      min: Math.min(...vals),
      max: Math.max(...vals),
      count: todayReadings.length,
    };
  }, [readings]);

  const recentReadings = useMemo(() => {
    return [...readings]
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      )
      .slice(0, 4);
  }, [readings]);

  const currentStatus = getHeartRateStatus(currentBpm, thresholds);
  const statusStyles = getStatusStyles(currentStatus);
  const beatDuration = `${Math.max(0.38, Math.min(1.5, 60 / Math.max(40, currentBpm))).toFixed(2)}s`;

  const kpiCards = [
    {
      label: 'Average heart rate',
      value: String(todayStats.avg),
      unit: 'BPM',
      footnote: demoMode
        ? "Based on today's demo readings"
        : "Based on today's readings",
      icon: Activity,
    },
    {
      label: 'Lowest today',
      value: todayStats.min !== null ? String(todayStats.min) : '—',
      unit: 'BPM',
      footnote: "Today's minimum reading",
      icon: ArrowDown,
    },
    {
      label: 'Highest today',
      value: todayStats.max !== null ? String(todayStats.max) : '—',
      unit: 'BPM',
      footnote: "Today's maximum reading",
      icon: ArrowUp,
    },
    {
      label: 'Readings today',
      value: String(todayStats.count),
      unit: '',
      footnote: 'Saved in this browser',
      icon: Calendar,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Greeting & actions row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] sm:text-[26px] font-bold tracking-tight text-[#eef6f8]">
            {getGreeting()}, {getFirstName(profile.fullName)}
          </h1>
          <p className="mt-1 text-[13.5px] text-[#7f9aa6]">
            Here&rsquo;s your health snapshot for today.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="min-h-[44px] rounded-2xl sm:rounded-xl border border-[#82b4c8]/20 bg-[#132533] px-4 py-2 text-[13px] font-semibold text-[#e2eff3] transition-all hover:bg-[#193042] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            View history
          </button>
          <button
            type="button"
            onClick={() => onNavigate('monitoring')}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl sm:rounded-xl bg-[#5be3c8] px-4 py-2 text-[13px] font-semibold text-[#07211d] shadow-[0_0_24px_rgba(91,227,200,0.2)] transition-all hover:bg-[#70ead2] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Activity className="h-4 w-4 stroke-[2.2]" />
            <span>Open monitoring</span>
          </button>
        </div>
      </div>

      {/* KPI cards grid: crisp 2x2 on phones/tablets, 4-up on wide desktop */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpiCards.map(({ label, value, unit, footnote, icon: Icon }) => (
          <div
            key={label}
            className="pg-card-kpi rounded-2xl p-4 sm:p-5 transition-colors duration-150 hover:border-[#5be3c8]/25"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11.5px] sm:text-[12.5px] font-medium text-[#8aa3af] leading-snug">
                {label}
              </span>
              <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl bg-[#5be3c8]/10 text-[#5be3c8] border border-[#5be3c8]/15">
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 stroke-[2]" />
              </span>
            </div>

            <div className="mt-3 sm:mt-4 flex items-baseline gap-1.5">
              <span className="font-mono text-[22px] sm:text-[26px] font-semibold leading-none tracking-tight text-[#eef6f8] tabular-nums">
                {value}
              </span>
              {unit && (
                <span className="text-[10.5px] sm:text-[11.5px] font-medium uppercase tracking-wider text-[#7f9aa6]">
                  {unit}
                </span>
              )}
            </div>

            <p className="mt-2 text-[10.5px] sm:text-[11.5px] text-[#6d8794] truncate">
              {footnote}
            </p>
          </div>
        ))}
      </div>

      {/* Middle split: Heart rate overview + Current heart rate */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col [&>div]:flex-1">
          <HeartRateChart
            readings={readings}
            thresholds={thresholds}
            range={chartRange}
            onRangeChange={onChartRangeChange}
          />
        </div>

        <div className="pg-card lg:col-span-5 xl:col-span-4 flex flex-col justify-between rounded-2xl p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#eef6f8]">
                Current heart rate
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#7f9aa6]">
                Last recorded reading
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap shrink-0 ${statusStyles.bg} ${statusStyles.border} ${statusStyles.text}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusStyles.dot}`} />
              {currentStatus}
            </span>
          </div>

          {/* Center glowing heart visual */}
          <div className="my-6 flex flex-col items-center justify-center text-center">
            <div className="relative flex h-28 w-28 items-center justify-center">
              <div
                className="pg-heart-glow pointer-events-none absolute inset-0 rounded-full blur-md"
                aria-hidden="true"
              />
              <div
                className={
                  monitoringActive || band.status === 'connected'
                    ? 'pg-animate-beat'
                    : 'pg-animate-beat-idle'
                }
                style={{ ['--beat-duration' as string]: beatDuration }}
              >
                <svg
                  viewBox="0 0 64 64"
                  className="h-[68px] w-[68px] drop-shadow-[0_6px_22px_rgba(240,98,122,0.45)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="pgHeartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ff8899" />
                      <stop offset="55%" stopColor="#f05a74" />
                      <stop offset="100%" stopColor="#c93e58" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M32 56s-21-12.8-25.5-26.2C3.1 19.6 9.8 10 20.1 10c5.5 0 9.6 3 11.9 6.7C34.3 13 38.4 10 43.9 10 54.2 10 60.9 19.6 57.5 29.8 53 43.2 32 56 32 56z"
                    fill="url(#pgHeartGrad)"
                  />
                </svg>
              </div>
            </div>

            <div className="mt-2 flex items-baseline justify-center gap-1.5">
              <span className="font-mono text-[42px] font-bold leading-none tracking-tight text-[#eef6f8] tabular-nums">
                {currentBpm}
              </span>
              <span className="text-[12.5px] font-medium uppercase tracking-wider text-[#7f9aa6]">
                BPM
              </span>
            </div>

            <p className="mt-2 text-[11.5px] text-[#7f9aa6]">
              Updated {formatTimeOnly(lastUpdatedIso)}
              {band.status === 'connected'
                ? ` · ${band.deviceName}${band.mode === 'simulated' ? ' (DEMO)' : ''}`
                : demoMode
                  ? ' · DEMO DATA'
                  : ''}
            </p>
          </div>

          {/* Bottom status & toggle rows */}
          <div className="space-y-3 border-t border-[#82b4c8]/10 pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] text-[#7f9aa6]">Health status</span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium ${statusStyles.bg} ${statusStyles.border} ${statusStyles.text}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusStyles.dot}`} />
                {currentStatus}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[12.5px] text-[#7f9aa6]">
                <Bluetooth
                  className={`h-3.5 w-3.5 ${
                    band.status === 'connected' ? 'text-[#5be3c8]' : 'text-[#64808e]'
                  }`}
                />
                <span>Wireless band</span>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('band')}
                className={`text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  band.status === 'connected'
                    ? 'text-[#5be3c8] hover:text-[#70ead2]'
                    : 'text-[#9cb6c2] hover:text-[#eef6f8]'
                }`}
              >
                {band.status === 'connected'
                  ? `${band.deviceName}${band.batteryLevel !== null ? ` · ${band.batteryLevel}%` : ''}`
                  : 'Connect band'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[12.5px] text-[#8aa3af]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    monitoringActive
                      ? 'bg-[#4ee4be] shadow-[0_0_8px_rgba(78,228,190,0.8)]'
                      : 'bg-[#647b87]'
                  }`}
                />
                {monitoringActive ? 'Monitoring is active' : 'Monitoring is off'}
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={monitoringActive}
                aria-label="Toggle live monitoring"
                onClick={onToggleMonitoring}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5be3c8] ${
                  monitoringActive
                    ? 'border-[#5be3c8]/60 bg-[#5be3c8]/25'
                    : 'border-[#82b4c8]/25 bg-[#1b2e3b]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform duration-200 ${
                    monitoringActive
                      ? 'translate-x-5.5 bg-[#5be3c8]'
                      : 'translate-x-1 bg-[#8aa3af]'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom split: Recent readings + Emergency support */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
        {/* Recent readings */}
        <div className="pg-card lg:col-span-7 xl:col-span-8 flex flex-col rounded-2xl p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#eef6f8]">
                Recent readings
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#7f9aa6]">
                Latest saved measurements
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="rounded-full border border-[#5be3c8]/28 bg-[#5be3c8]/10 px-3.5 py-1.5 text-[12px] font-semibold text-[#5be3c8] transition-colors hover:bg-[#5be3c8]/18 whitespace-nowrap shrink-0 cursor-pointer"
            >
              See all
            </button>
          </div>

          <div className="mt-4 divide-y divide-[#82b4c8]/10">
            {recentReadings.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-[#7f9aa6]">
                No readings saved yet. Start monitoring or add one in Health history.
              </p>
            ) : (
              recentReadings.map((reading) => {
                const rStatus = getHeartRateStatus(reading.bpm, thresholds);
                const rStyle = getStatusStyles(rStatus);
                return (
                  <button
                    key={reading.id}
                    type="button"
                    onClick={() => onNavigate('history')}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-white/[0.02] rounded-lg px-1.5 -mx-1.5 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-medium text-[#ddebf0]">
                        {formatReadingDateTime(reading.timestamp)}
                      </p>
                      <p className="mt-0.5 text-[10.5px] font-medium tracking-[0.06em] text-[#6d8794] uppercase">
                        {reading.source}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono text-[14px] font-semibold text-[#eef6f8] tabular-nums">
                        {reading.bpm} BPM
                      </span>
                      <span
                        className={`w-[58px] text-right text-[12.5px] font-medium ${rStyle.text}`}
                      >
                        {rStatus}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Emergency support card */}
        <div className="pg-card-emergency lg:col-span-5 xl:col-span-4 flex flex-col justify-between rounded-2xl p-5 sm:p-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-[#eef6f8]">
                  Emergency support
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#a0a9b8]">
                  Your safety contacts, close at hand
                </p>
              </div>
              <Heart className="h-[18px] w-[18px] shrink-0 text-[#f06d83] stroke-[1.9]" />
            </div>

            <p className="mt-5 text-[13px] leading-[1.58] text-[#b5c2cc]">
              Need help? You can start a simulated alert for your emergency
              contact. This will not send a real message.
            </p>

            {primaryContact ? (
              <div className="mt-5 flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3f5973] text-[12px] font-semibold text-[#e6f0f6]">
                  {getInitials(primaryContact.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold text-[#eef6f8]">
                    {primaryContact.name}
                  </p>
                  <p className="truncate font-mono text-[12px] text-[#95aab8] tabular-nums">
                    {primaryContact.phone}
                  </p>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('contacts')}
                className="mt-5 text-[13px] font-medium text-[#f06d83] underline underline-offset-4 hover:text-[#ff8aa0]"
              >
                Add your first emergency contact
              </button>
            )}
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => onStartAlert(primaryContact ?? undefined)}
              className="w-full sm:w-auto rounded-xl bg-[#e55d73] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_8px_22px_rgba(229,93,115,0.28)] transition-all hover:bg-[#f06d83] cursor-pointer"
            >
              Start simulated alert
            </button>
          </div>
        </div>
      </div>

      {/* Bottom disclaimer */}
      {showDisclaimer && (
        <div className="rounded-xl border border-[#82b4c8]/12 bg-[#0e1e2b]/80 px-4 py-3.5 text-[12.5px] leading-relaxed text-[#7f9aa6]">
          <span className="font-semibold text-[#d4e5ec]">Important:</span> Pulse
          Guard is a demonstration wellness tool, not a medical device or
          diagnostic service. Readings are simulated or manually entered. If you
          have health concerns or feel unwell, seek advice from a qualified
          healthcare professional.
        </div>
      )}
    </div>
  );
}
