import { useState, FormEvent } from 'react';
import { HeartPulse, X } from 'lucide-react';

interface ManualReadingModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (bpm: number, note?: string) => void;
}

export function ManualReadingModal({
  open,
  onClose,
  onAdd,
}: ManualReadingModalProps) {
  const [bpmInput, setBpmInput] = useState('72');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = Number(bpmInput);
    if (!Number.isFinite(num) || num < 30 || num > 220) {
      setError('Enter a heart rate between 30 and 220 BPM.');
      return;
    }
    onAdd(Math.round(num), note.trim() || undefined);
    setBpmInput('72');
    setNote('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#040a10]/80 sm:items-center sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-reading-title"
    >
      <div className="pg-sheet-up relative w-full max-w-md rounded-t-3xl border border-[#82b4c8]/20 bg-[#10202e] px-5 pb-7 pt-3 shadow-2xl sm:rounded-2xl sm:p-6 pb-safe">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#82b4c8]/30 sm:hidden" aria-hidden="true" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-xl p-2 text-[#7f9aa6] hover:bg-white/5 hover:text-white transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5be3c8]/15 text-[#5be3c8]">
            <HeartPulse className="h-5 w-5" />
          </span>
          <div>
            <h3
              id="manual-reading-title"
              className="text-[17px] font-semibold text-[#eef6f8]"
            >
              Log manual reading
            </h3>
            <p className="text-[12.5px] text-[#7f9aa6]">
              Saved locally in this browser
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="manual-bpm"
              className="block text-[12.5px] font-medium text-[#b9ced6]"
            >
              Heart rate (BPM)
            </label>
            <input
              id="manual-bpm"
              type="number"
              min={30}
              max={220}
              value={bpmInput}
              onChange={(e) => {
                setBpmInput(e.target.value);
                setError('');
              }}
              className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0a1620] px-3.5 py-2.5 font-mono text-[15px] text-[#eef6f8] focus:border-[#5be3c8] focus:outline-none tabular-nums"
              required
            />
            {error && (
              <p className="mt-1.5 text-[12px] text-[#f06d83]">{error}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="manual-note"
              className="block text-[12.5px] font-medium text-[#b9ced6]"
            >
              Context note <span className="text-[#64808e]">(optional)</span>
            </label>
            <input
              id="manual-note"
              type="text"
              placeholder="e.g., After evening walk, resting on couch"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={80}
              className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0a1620] px-3.5 py-2.5 text-[13.5px] text-[#eef6f8] placeholder:text-[#55707e] focus:border-[#5be3c8] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-[#82b4c8]/20 bg-[#132533] px-4 py-2.5 text-[13.5px] font-medium text-[#d4e5ec] hover:bg-[#1a3245] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-[#5be3c8] px-4 py-2.5 text-[13.5px] font-semibold text-[#07211d] hover:bg-[#70ead2] transition-colors"
            >
              Save reading
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
