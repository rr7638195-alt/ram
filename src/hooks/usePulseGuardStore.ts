import { useCallback, useEffect, useState } from 'react';
import {
  AlertThresholds,
  EmergencyContact,
  HeartRateReading,
  MonitoringScenario,
  PulseGuardState,
  SimulatedAlertLog,
  UserPreferences,
  UserProfile,
} from '../types';
import { createInitialState } from '../data/defaults';

const STORAGE_KEY = 'pulse_guard_state_v1';

const SCENARIO_RANGES: Record<MonitoringScenario, [number, number]> = {
  resting: [58, 68],
  walk: [78, 92],
  elevated: [98, 114],
  spike: [124, 138],
  low: [42, 49],
};

function loadInitialState(): PulseGuardState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PulseGuardState>;
    const fallback = createInitialState();
    return {
      readings: Array.isArray(parsed.readings) ? parsed.readings : fallback.readings,
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : fallback.contacts,
      profile: parsed.profile ? { ...fallback.profile, ...parsed.profile } : fallback.profile,
      thresholds: parsed.thresholds
        ? { ...fallback.thresholds, ...parsed.thresholds }
        : fallback.thresholds,
      preferences: parsed.preferences
        ? { ...fallback.preferences, ...parsed.preferences }
        : fallback.preferences,
      alertLogs: Array.isArray(parsed.alertLogs) ? parsed.alertLogs : [],
      demoMode: typeof parsed.demoMode === 'boolean' ? parsed.demoMode : true,
    };
  } catch {
    return createInitialState();
  }
}

export function usePulseGuardStore() {
  const [state, setState] = useState<PulseGuardState>(loadInitialState);
  const [monitoringActive, setMonitoringActive] = useState(false);
  const [scenario, setScenario] = useState<MonitoringScenario>('resting');

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  // Live simulation interval
  useEffect(() => {
    if (!monitoringActive) return;

    const tick = () => {
      const [min, max] = SCENARIO_RANGES[scenario];
      const nextBpm = Math.round(min + Math.random() * (max - min));
      const newReading: HeartRateReading = {
        id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        bpm: nextBpm,
        timestamp: new Date().toISOString(),
        source: 'SIMULATED',
        note: `Live stream (${scenario})`,
      };
      setState((prev) => ({
        ...prev,
        readings: [newReading, ...prev.readings].slice(0, 120),
      }));
    };

    tick();
    const timer = window.setInterval(tick, 3000);
    return () => window.clearInterval(timer);
  }, [monitoringActive, scenario]);

  const addReading = useCallback(
    (
      bpm: number,
      source: HeartRateReading['source'] = 'MANUAL',
      note?: string,
    ) => {
      const prefix =
        source === 'BAND' ? 'ble' : source === 'SIMULATED' ? 'sim' : 'man';
      const newReading: HeartRateReading = {
        id: `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        bpm,
        timestamp: new Date().toISOString(),
        source,
        note,
      };
      setState((prev) => ({
        ...prev,
        readings: [newReading, ...prev.readings].slice(0, 150),
      }));
    },
    [],
  );

  const addManualReading = useCallback(
    (bpm: number, note?: string) => addReading(bpm, 'MANUAL', note),
    [addReading],
  );

  const deleteReading = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      readings: prev.readings.filter((r) => r.id !== id),
    }));
  }, []);

  const clearReadings = useCallback(() => {
    setState((prev) => ({ ...prev, readings: [] }));
  }, []);

  const addContact = useCallback(
    (contact: Omit<EmergencyContact, 'id' | 'isPrimary'>) => {
      setState((prev) => {
        const isFirst = prev.contacts.length === 0;
        const created: EmergencyContact = {
          ...contact,
          id: `cnt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          isPrimary: isFirst,
        };
        return { ...prev, contacts: [...prev.contacts, created] };
      });
    },
    [],
  );

  const updateContact = useCallback(
    (id: string, updates: Omit<EmergencyContact, 'id' | 'isPrimary'>) => {
      setState((prev) => ({
        ...prev,
        contacts: prev.contacts.map((c) =>
          c.id === id ? { ...c, ...updates } : c,
        ),
      }));
    },
    [],
  );

  const setPrimaryContact = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) => ({ ...c, isPrimary: c.id === id })),
    }));
  }, []);

  const deleteContact = useCallback((id: string) => {
    setState((prev) => {
      const remaining = prev.contacts.filter((c) => c.id !== id);
      if (remaining.length > 0 && !remaining.some((c) => c.isPrimary)) {
        remaining[0] = { ...remaining[0], isPrimary: true };
      }
      return { ...prev, contacts: remaining };
    });
  }, []);

  const updateProfile = useCallback((profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
  }, []);

  const updateThresholds = useCallback((thresholds: AlertThresholds) => {
    setState((prev) => ({ ...prev, thresholds }));
  }, []);

  const updatePreferences = useCallback((preferences: UserPreferences) => {
    setState((prev) => ({ ...prev, preferences }));
  }, []);

  const toggleDemoMode = useCallback(() => {
    setState((prev) => ({ ...prev, demoMode: !prev.demoMode }));
  }, []);

  const logSimulatedAlert = useCallback(
    (outcome: 'Completed' | 'Cancelled', contact: EmergencyContact, bpm: number) => {
      const entry: SimulatedAlertLog = {
        id: `alr-${Date.now()}`,
        triggeredAt: new Date().toISOString(),
        contactName: contact.name,
        contactPhone: contact.phone,
        bpm,
        outcome,
      };
      setState((prev) => ({
        ...prev,
        alertLogs: [entry, ...prev.alertLogs].slice(0, 30),
      }));
    },
    [],
  );

  const resetAll = useCallback(() => {
    setMonitoringActive(false);
    setScenario('resting');
    const fresh = createInitialState();
    setState(fresh);
  }, []);

  return {
    state,
    monitoringActive,
    scenario,
    setMonitoringActive,
    toggleMonitoring: () => setMonitoringActive((prev) => !prev),
    setScenario,
    addReading,
    addManualReading,
    deleteReading,
    clearReadings,
    addContact,
    updateContact,
    setPrimaryContact,
    deleteContact,
    updateProfile,
    updateThresholds,
    updatePreferences,
    toggleDemoMode,
    logSimulatedAlert,
    resetAll,
  };
}
