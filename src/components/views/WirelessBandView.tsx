import {
  Activity,
  Battery,
  Bluetooth,
  BluetoothConnected,
  BluetoothOff,
  CheckCircle2,
  Loader2,
  Radio,
  Signal,
  Smartphone,
  Watch,
  Wifi,
} from 'lucide-react';
import {
  AlertThresholds,
  BandState,
  HeartRateReading,
  NavTab,
} from '../../types';
import {
  formatTimeOnly,
  getHeartRateStatus,
  getStatusStyles,
} from '../../data/defaults';

interface WirelessBandViewProps {
  band: BandState;
  isBluetoothSupported: boolean;
  readings: HeartRateReading[];
  thresholds: AlertThresholds;
  onConnectBluetooth: () => void;
  onConnectSimulated: (name?: string) => void;
  onDisconnect: () => void;
  onToggleAutoLog: () => void;
  onNavigate: (tab: NavTab) => void;
}

const DEMO_BANDS = [
  {
    name: 'PulseBand S2',
    detail: 'Wrist optical HR strap · Demo BLE profile',
  },
  {
    name: 'AeroFit H10',
    detail: 'Chest heart rate sensor · Demo BLE profile',
  },
];

export function WirelessBandView({
  band,
  isBluetoothSupported,
  readings,
  thresholds,
  onConnectBluetooth,
  onConnectSimulated,
  onDisconnect,
  onToggleAutoLog,
  onNavigate,
}: WirelessBandViewProps) {
  const isConnected = band.status === 'connected';
  const isBusy = band.status === 'scanning' || band.status === 'connecting';
  const liveStatus = band.liveBpm
    ? getHeartRateStatus(band.liveBpm, thresholds)
    : null;
  const liveStatusStyles = liveStatus ? getStatusStyles(liveStatus) : null;

  const recentBandReadings = readings
    .filter((r) => r.source === 'BAND' || (band.mode === 'simulated' && r.note?.includes('Demo band')))
    .slice(0, 6);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#eef6f8]">
            Wireless band
          </h1>
          <p className="mt-1 text-[13.5px] text-[#7f9aa6]">
            Pair a Bluetooth Low Energy heart rate band or preview live pairing with a demo band.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isConnected ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('monitoring')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#82b4c8]/22 bg-[#132533] px-4 py-2 text-[13px] font-semibold text-[#e2eff3] hover:bg-[#193042] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Activity className="h-4 w-4 text-[#5be3c8]" />
                <span>Open waveform</span>
              </button>
              <button
                type="button"
                onClick={onDisconnect}
                className="inline-flex items-center gap-2 rounded-xl bg-[#e55d73] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#f06d83] transition-colors cursor-pointer whitespace-nowrap"
              >
                <BluetoothOff className="h-4 w-4" />
                <span>Disconnect</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onConnectBluetooth}
              disabled={isBusy}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5be3c8] px-4 py-2 text-[13px] font-semibold text-[#07211d] shadow-[0_0_24px_rgba(91,227,200,0.2)] hover:bg-[#70ead2] disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{band.status === 'scanning' ? 'Scanning...' : 'Connecting...'}</span>
                </>
              ) : (
                <>
                  <Bluetooth className="h-4 w-4 stroke-[2.3]" />
                  <span>Pair Bluetooth band</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Main connection hero card */}
      <div className="pg-card rounded-2xl p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            {/* Animated Bluetooth / Watch emblem */}
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
              {(isConnected || isBusy) && (
                <>
                  <span
                    className={`absolute inset-0 rounded-full border ${
                      isConnected
                        ? 'border-[#5be3c8]/30 bg-[#5be3c8]/8'
                        : 'border-[#67c4f5]/35 bg-[#67c4f5]/8 animate-ping'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`absolute -inset-1.5 rounded-full border ${
                      isConnected
                        ? 'border-[#5be3c8]/15'
                        : 'border-[#67c4f5]/20'
                    }`}
                    aria-hidden="true"
                  />
                </>
              )}
              <span
                className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border ${
                  isConnected
                    ? 'border-[#5be3c8]/40 bg-[#5be3c8]/15 text-[#5be3c8]'
                    : isBusy
                      ? 'border-[#67c4f5]/35 bg-[#67c4f5]/12 text-[#67c4f5]'
                      : 'border-[#82b4c8]/20 bg-[#0d1c27] text-[#7f9aa6]'
                }`}
              >
                {isConnected ? (
                  <BluetoothConnected className="h-8 w-8" />
                ) : isBusy ? (
                  <Radio className="h-8 w-8 animate-pulse" />
                ) : (
                  <Watch className="h-8 w-8" />
                )}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-[19px] font-semibold text-[#eef6f8]">
                  {isConnected
                    ? band.deviceName
                    : isBusy
                      ? band.status === 'scanning'
                        ? 'Searching for nearby bands...'
                        : `Connecting to ${band.deviceName || 'band'}...`
                      : 'No wireless band connected'}
                </h2>
                {isConnected && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                      band.mode === 'bluetooth'
                        ? 'border-[#5be3c8]/30 bg-[#5be3c8]/12 text-[#5be3c8]'
                        : 'border-[#f0b45b]/35 bg-[#f0b45b]/12 text-[#f0b45b]'
                    }`}
                  >
                    {band.mode === 'bluetooth' ? 'BLE Connected' : 'Demo band'}
                  </span>
                )}
              </div>

              <p className="mt-1.5 text-[13px] text-[#7f9aa6]">
                {isConnected
                  ? band.mode === 'bluetooth'
                    ? 'Receiving real-time Heart Rate Measurement (0x2A37) packets over Web Bluetooth.'
                    : 'Streaming simulated heart rate packets so you can test the full wireless band workflow.'
                  : 'Connect any standard Bluetooth Low Energy heart rate strap or watch broadcasting GATT service 0x180D.'}
              </p>

              {!isConnected && !isBusy && !isBluetoothSupported && (
                <p className="mt-2.5 text-[12.5px] text-[#f0b45b]">
                  Web Bluetooth isn&rsquo;t supported in this browser. Open in Chrome or Edge to pair real hardware, or try a demo band below.
                </p>
              )}

              {band.errorMessage && (
                <p className="mt-2.5 text-[12.5px] text-[#f06d83]">
                  {band.errorMessage}
                </p>
              )}
            </div>
          </div>

          {/* Live BPM readout when connected */}
          {isConnected && (
            <div className="flex items-center gap-4 border-t border-[#82b4c8]/10 pt-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0 shrink-0">
              <div>
                <span className="block text-[11.5px] text-[#7f9aa6]">
                  Live band reading
                </span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-mono text-[34px] font-bold leading-none text-[#eef6f8] tabular-nums">
                    {band.liveBpm ?? '—'}
                  </span>
                  <span className="text-[12px] font-medium uppercase tracking-wider text-[#7f9aa6]">
                    BPM
                  </span>
                </div>
              </div>
              {liveStatus && liveStatusStyles && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium ${liveStatusStyles.bg} ${liveStatusStyles.border} ${liveStatusStyles.text}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${liveStatusStyles.dot}`} />
                  {liveStatus}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Band telemetry strip */}
        {isConnected && (
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#82b4c8]/10 pt-5 sm:grid-cols-4">
            <div className="rounded-xl border border-[#82b4c8]/12 bg-[#0b1822]/70 p-3.5">
              <div className="flex items-center gap-2 text-[11.5px] text-[#7f9aa6]">
                <Battery className="h-3.5 w-3.5 text-[#5be3c8]" />
                <span>Battery</span>
              </div>
              <p className="mt-1.5 font-mono text-[16px] font-semibold text-[#eef6f8] tabular-nums">
                {band.batteryLevel !== null ? `${band.batteryLevel}%` : 'N/A'}
              </p>
            </div>

            <div className="rounded-xl border border-[#82b4c8]/12 bg-[#0b1822]/70 p-3.5">
              <div className="flex items-center gap-2 text-[11.5px] text-[#7f9aa6]">
                <Signal className="h-3.5 w-3.5 text-[#5be3c8]" />
                <span>Link quality</span>
              </div>
              <p className="mt-1.5 font-mono text-[16px] font-semibold text-[#eef6f8] tabular-nums">
                {band.signalPercent !== null ? `${band.signalPercent}%` : 'Good'}
              </p>
            </div>

            <div className="rounded-xl border border-[#82b4c8]/12 bg-[#0b1822]/70 p-3.5">
              <div className="flex items-center gap-2 text-[11.5px] text-[#7f9aa6]">
                <Wifi className="h-3.5 w-3.5 text-[#5be3c8]" />
                <span>Skin contact</span>
              </div>
              <p className="mt-1.5 text-[14.5px] font-semibold text-[#eef6f8]">
                {band.sensorContact === 'detected'
                  ? 'Good contact'
                  : band.sensorContact === 'not-detected'
                    ? 'Adjust strap'
                    : 'Streaming'}
              </p>
            </div>

            <div className="rounded-xl border border-[#82b4c8]/12 bg-[#0b1822]/70 p-3.5">
              <div className="flex items-center gap-2 text-[11.5px] text-[#7f9aa6]">
                <Activity className="h-3.5 w-3.5 text-[#5be3c8]" />
                <span>Packets</span>
              </div>
              <p className="mt-1.5 font-mono text-[16px] font-semibold text-[#eef6f8] tabular-nums">
                {band.packetsReceived}
                {band.lastPacketAt && (
                  <span className="ml-2 text-[11px] font-normal text-[#6d8794]">
                    {formatTimeOnly(band.lastPacketAt)}
                  </span>
                )}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom 2-column grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Pairing options & settings */}
        <div className="pg-card lg:col-span-7 rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-[16px] font-semibold text-[#eef6f8]">
              Try a simulated wireless band
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#7f9aa6]">
              Don&rsquo;t have a physical BLE heart rate band nearby? Connect a demo band to preview live streaming.
            </p>
          </div>

          <div className="space-y-2.5">
            {DEMO_BANDS.map((demo) => {
              const activeThis =
                isConnected &&
                band.mode === 'simulated' &&
                band.deviceName === demo.name;
              return (
                <div
                  key={demo.name}
                  className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border p-3.5 transition-colors ${
                    activeThis
                      ? 'border-[#5be3c8]/40 bg-[#5be3c8]/10'
                      : 'border-[#82b4c8]/14 bg-[#0d1c27]/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#163042] text-[#5be3c8]">
                      <Watch className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-[#eef6f8]">
                        {demo.name}
                      </p>
                      <p className="truncate text-[12px] text-[#7f9aa6]">
                        {demo.detail}
                      </p>
                    </div>
                  </div>

                  {activeThis ? (
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#5be3c8] shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                      Connected
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onConnectSimulated(demo.name)}
                      disabled={isBusy}
                      className="rounded-xl border border-[#82b4c8]/22 bg-[#132533] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#e2eff3] hover:border-[#5be3c8]/40 hover:bg-[#193042] transition-colors shrink-0 cursor-pointer"
                    >
                      Connect demo
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[#82b4c8]/10 pt-4">
            <div>
              <p className="text-[13.5px] font-medium text-[#eef6f8]">
                Auto-save readings to history
              </p>
              <p className="text-[12px] text-[#7f9aa6]">
                Records one snapshot every 4 seconds while a band is streaming.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={band.autoLogReadings}
              onClick={onToggleAutoLog}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                band.autoLogReadings
                  ? 'border-[#5be3c8]/60 bg-[#5be3c8]/25'
                  : 'border-[#82b4c8]/25 bg-[#1b2e3b]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                  band.autoLogReadings
                    ? 'translate-x-5.5 bg-[#5be3c8]'
                    : 'translate-x-1 bg-[#8aa3af]'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Compatibility & recent band captures */}
        <div className="pg-card lg:col-span-5 rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-[16px] font-semibold text-[#eef6f8]">
              Recent band readings
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#7f9aa6]">
              Snapshots synced from your connected band
            </p>

            {recentBandReadings.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-[#82b4c8]/15 bg-[#0b1822]/50 p-4 text-[12.5px] text-[#6d8794]">
                No band readings saved yet. Pair a Bluetooth band or connect a demo band to start syncing.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#82b4c8]/10 text-[13px]">
                {recentBandReadings.map((r) => {
                  const st = getHeartRateStatus(r.bpm, thresholds);
                  const style = getStatusStyles(st);
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between py-2.5"
                    >
                      <div>
                        <span className="font-mono text-[#c5d7df] tabular-nums">
                          {formatTimeOnly(r.timestamp)}
                        </span>
                        <span className="ml-2 text-[10.5px] uppercase tracking-wider text-[#5be3c8]">
                          {r.source}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold text-[#eef6f8] tabular-nums">
                          {r.bpm} BPM
                        </span>
                        <span className={`w-14 text-right text-[12px] ${style.text}`}>
                          {st}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border-t border-[#82b4c8]/10 pt-4">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[#d4e5ec]">
              <Smartphone className="h-4 w-4 text-[#5be3c8]" />
              <span>Compatible hardware</span>
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#7f9aa6]">
              Works with BLE heart rate sensors supporting the standard Heart Rate Service (0x180D), including Polar, Garmin, Wahoo, Coospo, and wearables with HR broadcast enabled. Requires Chrome or Edge over HTTPS.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
