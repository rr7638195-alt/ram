import { AlertThresholds, HeartRateStatus, PulseGuardState } from '../types';

export const DEFAULT_THRESHOLDS: AlertThresholds = {
  lowBpm: 50,
  elevatedBpm: 95,
  highBpm: 120,
};

export const DEFAULT_PREFERENCES = {
  defaultChartRange: 'today' as const,
  soundAlerts: true,
  showDisclaimer: true,
};

function makeTodayIso(hoursAgo: number, minuteOffset = 0): string {
  const d = new Date();
  d.setHours(d.getHours() - hoursAgo, d.getMinutes() - minuteOffset, 0, 0);
  return d.toISOString();
}

function makeDaysAgoIso(daysAgo: number, hour: number, minute = 15): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function createInitialState(): PulseGuardState {
  const now = new Date();
  const baseMinutes = now.getMinutes();

  return {
    demoMode: true,
    profile: {
      fullName: 'Rajan Ram',
      accountType: 'Personal account',
      email: 'rajan.ram@example.com',
      age: 29,
      restingBaseline: 62,
    },
    thresholds: { ...DEFAULT_THRESHOLDS },
    preferences: { ...DEFAULT_PREFERENCES },
    contacts: [
      {
        id: 'contact-jamie',
        name: 'Jamie Morgan',
        phone: '+1 (555) 014-2086',
        relation: 'Family',
        isPrimary: true,
      },
      {
        id: 'contact-alex',
        name: 'Dr. Alex Rivera',
        phone: '+1 (555) 019-4410',
        relation: 'Primary physician',
        isPrimary: false,
      },
    ],
    alertLogs: [],
    readings: [
      {
        id: 'seed-1',
        bpm: 60,
        timestamp: makeTodayIso(0, Math.min(baseMinutes, 2)),
        source: 'SIMULATED',
        note: 'Quiet resting baseline',
      },
      {
        id: 'seed-2',
        bpm: 61,
        timestamp: makeTodayIso(0, 16),
        source: 'SIMULATED',
        note: 'Seated morning check',
      },
      {
        id: 'seed-3',
        bpm: 65,
        timestamp: makeTodayIso(0, 38),
        source: 'SIMULATED',
        note: 'Light movement around room',
      },
      {
        id: 'seed-4',
        bpm: 64,
        timestamp: makeTodayIso(1, 5),
        source: 'SIMULATED',
        note: 'After morning coffee',
      },
      {
        id: 'seed-5',
        bpm: 62,
        timestamp: makeDaysAgoIso(1, 19, 40),
        source: 'SIMULATED',
        note: 'Previous evening check',
      },
      {
        id: 'seed-6',
        bpm: 78,
        timestamp: makeDaysAgoIso(1, 14, 10),
        source: 'MANUAL',
        note: 'Post-walk manual entry',
      },
      {
        id: 'seed-7',
        bpm: 59,
        timestamp: makeDaysAgoIso(2, 21, 15),
        source: 'SIMULATED',
        note: 'Evening wind down',
      },
      {
        id: 'seed-8',
        bpm: 71,
        timestamp: makeDaysAgoIso(2, 11, 20),
        source: 'SIMULATED',
        note: 'Midday desk break',
      },
      {
        id: 'seed-9',
        bpm: 84,
        timestamp: makeDaysAgoIso(3, 17, 50),
        source: 'SIMULATED',
        note: 'Stairs climb demo reading',
      },
      {
        id: 'seed-10',
        bpm: 63,
        timestamp: makeDaysAgoIso(3, 8, 30),
        source: 'SIMULATED',
        note: 'Morning resting check',
      },
      {
        id: 'seed-11',
        bpm: 67,
        timestamp: makeDaysAgoIso(4, 15, 10),
        source: 'SIMULATED',
        note: 'Afternoon check-in',
      },
      {
        id: 'seed-12',
        bpm: 98,
        timestamp: makeDaysAgoIso(4, 18, 25),
        source: 'SIMULATED',
        note: 'Brisk cardio demo spike',
      },
      {
        id: 'seed-13',
        bpm: 60,
        timestamp: makeDaysAgoIso(5, 9, 5),
        source: 'SIMULATED',
        note: 'Calm morning sample',
      },
      {
        id: 'seed-14',
        bpm: 72,
        timestamp: makeDaysAgoIso(5, 16, 40),
        source: 'MANUAL',
        note: 'Evening manual log',
      },
      {
        id: 'seed-15',
        bpm: 58,
        timestamp: makeDaysAgoIso(6, 7, 50),
        source: 'SIMULATED',
        note: 'Early resting baseline',
      },
      {
        id: 'seed-16',
        bpm: 69,
        timestamp: makeDaysAgoIso(6, 13, 30),
        source: 'SIMULATED',
        note: 'Post-lunch check',
      },
    ],
  };
}

export function getHeartRateStatus(
  bpm: number,
  thresholds: AlertThresholds = DEFAULT_THRESHOLDS,
): HeartRateStatus {
  if (bpm < thresholds.lowBpm) return 'Low';
  if (bpm >= thresholds.highBpm) return 'High';
  if (bpm >= thresholds.elevatedBpm) return 'Elevated';
  return 'Normal';
}

export function getStatusStyles(status: HeartRateStatus): {
  text: string;
  dot: string;
  bg: string;
  border: string;
} {
  switch (status) {
    case 'Low':
      return {
        text: 'text-[#67c4f5]',
        dot: 'bg-[#67c4f5]',
        bg: 'bg-[#67c4f5]/10',
        border: 'border-[#67c4f5]/25',
      };
    case 'Elevated':
      return {
        text: 'text-[#f0b45b]',
        dot: 'bg-[#f0b45b]',
        bg: 'bg-[#f0b45b]/12',
        border: 'border-[#f0b45b]/30',
      };
    case 'High':
      return {
        text: 'text-[#f06d83]',
        dot: 'bg-[#f06d83]',
        bg: 'bg-[#f06d83]/12',
        border: 'border-[#f06d83]/30',
      };
    case 'Normal':
    default:
      return {
        text: 'text-[#4ee4be]',
        dot: 'bg-[#4ee4be]',
        bg: 'bg-[#4ee4be]/10',
        border: 'border-[#4ee4be]/25',
      };
  }
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'PG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  return trimmed.split(/\s+/)[0] || 'there';
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function formatReadingDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const day = date.getDate();
  const month = date.toLocaleString('en-GB', { month: 'short' });
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month}, ${hours}:${minutes}`;
}

export function formatTimeOnly(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
