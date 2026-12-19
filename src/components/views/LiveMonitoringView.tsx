import {
  Activity,
  Bluetooth,
  Pause,
  Play,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import {
  AlertThresholds,
  BandState,
  EmergencyContact,
  HeartRateReading,
  MonitoringScenario,
} from '../../types';
import {
  formatTimeOnly,
  getHeartRateStatus,
  getStatusStyles,
} from '../../data/defaults';
import { EcgWaveform } from '../EcgWaveform';

interface LiveMonitoringViewProps {
  currentBpm: number;
  lastUpdatedIso: string;
  monitoringActive: boolean;
  scenario: MonitoringScenario;
  thresholds: AlertThresholds;
  readings: HeartRateReading[];
  primaryContact: EmergencyContact | null;
  band: BandState;
  onToggleMonitoring: () => void;
  onChangeScenario: (scenario: MonitoringScenario) => void;
  onOpenManualModal: () => void;
  onOpenBand: () => void;
  onStartAlert: (contact?: EmergencyContact) => void;
}

const SCENARIOS: {
  id: MonitoringScenario;
  label: string;
  range: string;
  description: string;
}[] = [
  {
    id: 'resting',
    label: 'Resting',
    range: '58–68 BPM',
    description: 'Calm seated baseline',
  },
  {
    id: 'walk',
    label: 'Brisk walk',
    range: '78–92 BPM',
    description: 'Light aerobic movement',
  },
  {
    id: 'elevated',
    label: 'Elevated',
    range: '98–114 BPM',
    description: 'Mild exertion or stress',
  },
  {
    id: 'spike',
    label: 'High spike',
    range: '124–138 BPM',
    description: 'Tests high-rate alert state',
  },
  {
    id: 'low',
    label: 'Low rate',
    range: '42–49 BPM',
    description: 'Tests low-rate threshold',
  },
];

export function LiveMonitoringView({
  currentBpm,
  lastUpdatedIso,
  monitoringActive,
  scenario,
  thresholds,
  readings,
  primaryContact,
  band,
  onToggleMonitoring,
  onChangeScenario,
  onOpenManualModal,
  onOpenBand,
  onStartAlert,
}: LiveMonitoringViewProps) {
  const bandConnected = band.status === 'connected';
  const streamActive = monitoringActive || bandConnected;
  const status = getHeartRateStatus(currentBpm, thresholds);
  const styles = getStatusStyles(status);
  const accentHex =
    status === 'High'
      ? '#f06d83'
      : status === 'Elevated'
        ? '#f0b45b'
        : status === 'Low'
          ? '#67c4f5'
          : '#5be3c8';

  const latestTen = [...readings]
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )
    .slice(0, 6);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#eef6f8]">
            Live monitoring
          </h1>
          <p className="mt-1 text-[13.5px] text-[#7f9aa6]">
            Simulated real-time pulse stream and ECG waveform preview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenBand}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              bandConnected
                ? 'border-[#5be3c8]/35 bg-[#5be3c8]/12 text-[#5be3c8] hover:bg-[#5be3c8]/18'
                : 'border-[#82b4c8]/22 bg-[#132533] text-[#e2eff3] hover:bg-[#193042]'
            }`}
          >
            <Bluetooth className="h-4 w-4" />
            <span>{bandConnected ? band.deviceName : 'Connect band'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenManualModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#82b4c8]/22 bg-[#132533] px-4 py-2 text-[13px] font-semibold text-[#e2eff3] hover:bg-[#193042] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add reading</span>
          </button>
          <button
            type="button"
            onClick={onToggleMonitoring}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition-all cursor-pointer ${
              monitoringActive
                ? 'bg-[#e55d73] text-white hover:bg-[#f06d83]'
                : 'bg-[#5be3c8] text-[#07211d] hover:bg-[#70ead2]'
            }`}
          >
            {monitoringActive ? (
              <>
                <Pause className="h-4 w-4" />
                <span>Stop monitoring</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>Start monitoring</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main ECG waveform card */}
      <div className="pg-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5be3c8]/12 text-[#5be3c8] border border-[#5be3c8]/20">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[32px] font-bold leading-none text-[#eef6f8] tabular-nums">
                  {currentBpm}
                </span>
                <span className="text-[12px] font-medium uppercase tracking-wider text-[#7f9aa6]">
                  BPM
                </span>
                <span
                  className={`ml-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium ${styles.bg} ${styles.border} ${styles.text}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
                  {status}
                </span>
              </div>
              <p className="mt-1 text-[12px] text-[#7f9aa6]">
                Last sample {formatTimeOnly(lastUpdatedIso)} ·{' '}
                {bandConnected
                  ? `Receiving from ${band.deviceName}${band.mode === 'simulated' ? ' (demo)' : ''}`
                  : monitoringActive
                    ? 'Streaming every 3 seconds'
                    : 'Stream paused'}
              </p>
            </div>
          </div>

          {(status === 'High' || status === 'Low') && (
            <button
              type="button"
              onClick={() => onStartAlert(primaryContact ?? undefined)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#e55d73] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#f06d83] transition-colors cursor-pointer"
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Start simulated alert</span>
            </button>
          )}
        </div>

        <EcgWaveform
          bpm={currentBpm}
          active={streamActive}
          accentColor={accentHex}
        />
      </div>

      {/* Simulation scenario controls + recent feed */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="pg-card lg:col-span-7 rounded-2xl p-5 sm:p-6">
          <h2 className="text-[16px] font-semibold text-[#eef6f8]">
            Simulation profile
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[#7f9aa6]">
            Choose a demo heart rate pattern to preview live status updates.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SCENARIOS.map((item) => {
              const active = scenario === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeScenario(item.id)}
                  className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#5be3c8]/45 bg-[#5be3c8]/10'
                      : 'border-[#82b4c8]/14 bg-[#0d1c27]/70 hover:border-[#82b4c8]/30 hover:bg-[#112432]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[13.5px] font-semibold ${
                        active ? 'text-[#5be3c8]' : 'text-[#eef6f8]'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#7f9aa6] tabular-nums">
                      {item.range}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#7f9aa6]">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pg-card lg:col-span-5 rounded-2xl p-5 sm:p-6">
          <h2 className="text-[16px] font-semibold text-[#eef6f8]">
            Live capture log
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[#7f9aa6]">
            Most recent saved readings
          </p>

          <div className="mt-4 divide-y divide-[#82b4c8]/10">
            {latestTen.map((r) => {
              const rs = getHeartRateStatus(r.bpm, thresholds);
              const rst = getStatusStyles(rs);
              return (
                <div
                  key={r.id}
                  className="flex items-center justify-between py-2.5 text-[13px]"
                >
                  <div>
                    <span className="font-mono text-[#c5d7df] tabular-nums">
                      {formatTimeOnly(r.timestamp)}
                    </span>
                    <span className="ml-2 text-[10.5px] uppercase tracking-wider text-[#64808e]">
                      {r.source}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-semibold text-[#eef6f8] tabular-nums">
                      {r.bpm} BPM
                    </span>
                    <span className={`w-14 text-right text-[12px] ${rst.text}`}>
                      {rs}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
