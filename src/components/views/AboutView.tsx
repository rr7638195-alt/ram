import { Activity, Database, HeartPulse, ShieldCheck } from 'lucide-react';
import { AlertThresholds } from '../../types';

interface AboutViewProps {
  thresholds: AlertThresholds;
}

export function AboutView({ thresholds }: AboutViewProps) {
  const zones = [
    {
      name: 'Low',
      range: `< ${thresholds.lowBpm} BPM`,
      color: 'text-[#67c4f5]',
      note: 'Below your configured resting low threshold.',
    },
    {
      name: 'Normal',
      range: `${thresholds.lowBpm}–${thresholds.elevatedBpm - 1} BPM`,
      color: 'text-[#4ee4be]',
      note: 'Typical calm resting range for most adults.',
    },
    {
      name: 'Elevated',
      range: `${thresholds.elevatedBpm}–${thresholds.highBpm - 1} BPM`,
      color: 'text-[#f0b45b]',
      note: 'Common during brisk activity, caffeine, or stress.',
    },
    {
      name: 'High',
      range: `≥ ${thresholds.highBpm} BPM`,
      color: 'text-[#f06d83]',
      note: 'Triggers the simulated alert prompt in Live monitoring.',
    },
  ];

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-[24px] font-bold tracking-tight text-[#eef6f8]">
          About Pulse Guard
        </h1>
        <p className="mt-1 text-[13.5px] text-[#7f9aa6]">
          A browser-based heart rate wellness dashboard built for clear, calm context.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="pg-card rounded-2xl p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5be3c8]/12 text-[#5be3c8]">
            <Activity className="h-5 w-5" />
          </span>
          <h3 className="mt-3.5 text-[15px] font-semibold text-[#eef6f8]">
            Simulated readings
          </h3>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#7f9aa6]">
            Live monitoring generates realistic sample BPM readings and an animated waveform directly in your browser.
          </p>
        </div>

        <div className="pg-card rounded-2xl p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5be3c8]/12 text-[#5be3c8]">
            <Database className="h-5 w-5" />
          </span>
          <h3 className="mt-3.5 text-[15px] font-semibold text-[#eef6f8]">
            Local browser storage
          </h3>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#7f9aa6]">
            Your profile, manual entries, thresholds, and emergency contacts remain private in this browser via localStorage.
          </p>
        </div>

        <div className="pg-card rounded-2xl p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e55d73]/15 text-[#f06d83]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h3 className="mt-3.5 text-[15px] font-semibold text-[#eef6f8]">
            Simulated safety flow
          </h3>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#7f9aa6]">
            Emergency alerts run a safe local countdown preview and never transmit real SMS messages or phone calls.
          </p>
        </div>
      </div>

      <div className="pg-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <HeartPulse className="h-5 w-5 text-[#5be3c8]" />
          <h2 className="text-[16px] font-semibold text-[#eef6f8]">
            Configured heart rate zones
          </h2>
        </div>

        <div className="mt-4 divide-y divide-[#82b4c8]/10">
          {zones.map((z) => (
            <div
              key={z.name}
              className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <span className={`w-20 text-[13.5px] font-semibold ${z.color}`}>
                  {z.name}
                </span>
                <span className="font-mono text-[13px] text-[#eef6f8] tabular-nums">
                  {z.range}
                </span>
              </div>
              <p className="text-[12.5px] text-[#7f9aa6]">{z.note}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#82b4c8]/14 bg-[#0e1e2b]/80 p-4 text-[12.5px] leading-relaxed text-[#8aa3af]">
        <span className="font-semibold text-[#eef6f8]">Medical disclaimer:</span>{' '}
        Pulse Guard is a demonstration wellness prototype and not a medical
        device, diagnostic tool, or emergency dispatch service. Do not rely on
        simulated or manually entered data for clinical decisions. If you
        experience chest pain, dizziness, or feel unwell, contact local
        emergency services or a qualified healthcare professional immediately.
      </div>
    </div>
  );
}
