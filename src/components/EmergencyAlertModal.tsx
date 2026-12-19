import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Phone,
  ShieldAlert,
  X,
} from 'lucide-react';
import { EmergencyContact } from '../types';
import { getInitials } from '../data/defaults';

interface EmergencyAlertModalProps {
  open: boolean;
  contact: EmergencyContact | null;
  allContacts: EmergencyContact[];
  currentBpm: number;
  onClose: () => void;
  onLogAlert: (outcome: 'Completed' | 'Cancelled', contact: EmergencyContact) => void;
}

export function EmergencyAlertModal({
  open,
  contact,
  allContacts,
  currentBpm,
  onClose,
  onLogAlert,
}: EmergencyAlertModalProps) {
  const [stage, setStage] = useState<'countdown' | 'sent' | 'cancelled'>(
    'countdown',
  );
  const [secondsLeft, setSecondsLeft] = useState(5);

  const targetContact = contact ?? allContacts.find((c) => c.isPrimary) ?? allContacts[0] ?? null;

  useEffect(() => {
    if (open) {
      setStage('countdown');
      setSecondsLeft(5);
    }
  }, [open, contact]);

  useEffect(() => {
    if (!open || stage !== 'countdown') return;
    if (secondsLeft <= 0) {
      setStage('sent');
      if (targetContact) {
        onLogAlert('Completed', targetContact);
      }
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [open, stage, secondsLeft, onLogAlert, targetContact]);

  if (!open) return null;

  const handleCancel = () => {
    setStage('cancelled');
    if (targetContact) {
      onLogAlert('Cancelled', targetContact);
    }
  };

  const handleSendNow = () => {
    setStage('sent');
    if (targetContact) {
      onLogAlert('Completed', targetContact);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#040a10]/80 sm:items-center sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="simulated-alert-title"
    >
      <div className="pg-sheet-up relative w-full max-w-md rounded-t-3xl border border-[#e55d73]/30 bg-[#101e2b] px-5 pb-7 pt-3 shadow-2xl sm:rounded-2xl sm:p-6 pb-safe">
        {/* Mobile grab handle */}
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#82b4c8]/30 sm:hidden" aria-hidden="true" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close alert dialog"
          className="absolute right-4 top-4 rounded-xl p-2 text-[#7f9aa6] hover:bg-white/5 hover:text-white transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Notice banner */}
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#f0b45b]/30 bg-[#f0b45b]/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#f0b45b] uppercase">
          <AlertTriangle className="h-3.5 w-3.5" />
          Simulation only — no real SMS or call
        </div>

        {stage === 'countdown' && (
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e55d73]/18 text-[#f06d83]">
                <ShieldAlert className="h-6 w-6" />
              </span>
              <div>
                <h3
                  id="simulated-alert-title"
                  className="text-[18px] font-semibold text-[#eef6f8]"
                >
                  Simulated emergency alert
                </h3>
                <p className="text-[12.5px] text-[#8ea7b3]">
                  Preparing demo alert in{' '}
                  <span className="font-mono font-semibold text-[#f06d83] tabular-nums">
                    {secondsLeft}s
                  </span>
                </p>
              </div>
            </div>

            {targetContact ? (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#82b4c8]/14 bg-[#0b1721] p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#243b4e] text-[13px] font-semibold text-[#d4e5ec]">
                  {getInitials(targetContact.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-[#eef6f8]">
                    {targetContact.name}
                  </p>
                  <p className="truncate text-[12.5px] text-[#7f9aa6]">
                    {targetContact.phone} · {targetContact.relation}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-[#82b4c8]/14 bg-[#0b1721] p-3.5 text-[13px] text-[#8ea7b3]">
                No emergency contact configured yet. You can add one under
                Emergency contacts.
              </p>
            )}

            <div className="mt-4 rounded-xl border border-[#82b4c8]/10 bg-[#0b1721]/60 p-3 text-[12.5px] leading-relaxed text-[#8ea7b3]">
              Simulated message preview: &ldquo;Pulse Guard demo check — latest
              reading is{' '}
              <span className="font-mono font-semibold text-[#eef6f8] tabular-nums">
                {currentBpm} BPM
              </span>
              . No actual message will leave your browser.&rdquo;
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 rounded-xl border border-[#82b4c8]/22 bg-[#132533] px-4 py-2.5 text-[13.5px] font-medium text-[#d4e5ec] hover:bg-[#1a3245] transition-colors"
              >
                Cancel alert
              </button>
              <button
                type="button"
                onClick={handleSendNow}
                className="flex-1 rounded-xl bg-[#e55d73] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#f06d83] transition-colors"
              >
                Trigger now
              </button>
            </div>
          </div>
        )}

        {stage === 'sent' && (
          <div className="text-center py-2">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#4ee4be]/15 text-[#4ee4be]">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <h3
              id="simulated-alert-title"
              className="mt-3 text-[18px] font-semibold text-[#eef6f8]"
            >
              Simulated alert recorded
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#8ea7b3]">
              Demo notification was logged for{' '}
              <span className="font-medium text-[#eef6f8]">
                {targetContact?.name ?? 'your primary contact'}
              </span>{' '}
              with reading{' '}
              <span className="font-mono text-[#eef6f8] tabular-nums">
                {currentBpm} BPM
              </span>
              . No real call or SMS was dispatched.
            </p>
            {targetContact && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#82b4c8]/15 bg-[#0b1721] px-3 py-1.5 text-[12px] text-[#8ea7b3]">
                <Phone className="h-3.5 w-3.5 text-[#5be3c8]" />
                {targetContact.phone}
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-xl bg-[#5be3c8] px-4 py-2.5 text-[13.5px] font-semibold text-[#07211d] hover:bg-[#70ead2] transition-colors"
            >
              Done
            </button>
          </div>
        )}

        {stage === 'cancelled' && (
          <div className="text-center py-2">
            <h3
              id="simulated-alert-title"
              className="text-[18px] font-semibold text-[#eef6f8]"
            >
              Simulated alert cancelled
            </h3>
            <p className="mt-2 text-[13px] text-[#8ea7b3]">
              The demo countdown was stopped before triggering. No notification
              was simulated.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-xl border border-[#82b4c8]/22 bg-[#132533] px-4 py-2.5 text-[13.5px] font-medium text-[#eef6f8] hover:bg-[#1a3245] transition-colors"
            >
              Back to dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
