import { useCallback, useEffect, useRef, useState } from 'react';
import { BandState, ReadingSource } from '../types';

// Minimal Web Bluetooth API typings (avoids external @types/web-bluetooth dependency)
interface BTCharacteristic extends EventTarget {
  value?: DataView;
  startNotifications: () => Promise<BTCharacteristic>;
  stopNotifications: () => Promise<BTCharacteristic>;
  readValue: () => Promise<DataView>;
}

interface BTService {
  getCharacteristic: (uuid: string | number) => Promise<BTCharacteristic>;
}

interface BTGATTServer {
  connected: boolean;
  connect: () => Promise<BTGATTServer>;
  disconnect: () => void;
  getPrimaryService: (uuid: string | number) => Promise<BTService>;
}

interface BTDevice extends EventTarget {
  id: string;
  name?: string;
  gatt?: BTGATTServer;
}

interface BTNavigator {
  bluetooth?: {
    requestDevice: (options: {
      filters?: Array<{ services?: Array<string | number>; namePrefix?: string }>;
      optionalServices?: Array<string | number>;
      acceptAllDevices?: boolean;
    }) => Promise<BTDevice>;
  };
}

export interface ParsedHeartRatePacket {
  bpm: number;
  sensorContact: 'detected' | 'not-detected' | 'unknown';
  rrIntervalMs: number | null;
}

/**
 * Parses standard Bluetooth SIG Heart Rate Measurement characteristic (0x2A37).
 */
export function parseHeartRateMeasurement(value: DataView): ParsedHeartRatePacket {
  const flags = value.getUint8(0);
  const is16Bit = (flags & 0x01) !== 0;
  const contactStatusBits = (flags >> 1) & 0x03;
  const hasEnergyExpended = (flags & 0x08) !== 0;
  const hasRrInterval = (flags & 0x10) !== 0;

  let offset = 1;
  let bpm: number;
  if (is16Bit) {
    bpm = value.getUint16(offset, true);
    offset += 2;
  } else {
    bpm = value.getUint8(offset);
    offset += 1;
  }

  if (hasEnergyExpended) {
    offset += 2;
  }

  let rrIntervalMs: number | null = null;
  if (hasRrInterval && value.byteLength >= offset + 2) {
    const rawRr = value.getUint16(offset, true);
    rrIntervalMs = Math.round((rawRr / 1024) * 1000);
  }

  let sensorContact: 'detected' | 'not-detected' | 'unknown' = 'unknown';
  if (contactStatusBits === 0x02) sensorContact = 'not-detected';
  else if (contactStatusBits === 0x03) sensorContact = 'detected';

  return { bpm, sensorContact, rrIntervalMs };
}

const INITIAL_BAND_STATE: BandState = {
  status: 'disconnected',
  mode: 'none',
  deviceName: null,
  deviceId: null,
  batteryLevel: null,
  signalPercent: null,
  sensorContact: 'unknown',
  liveBpm: null,
  rrIntervalMs: null,
  lastPacketAt: null,
  packetsReceived: 0,
  errorMessage: null,
  autoLogReadings: true,
};

interface UseWirelessBandOptions {
  onReading: (bpm: number, source: ReadingSource, note: string) => void;
}

export function useWirelessBand({ onReading }: UseWirelessBandOptions) {
  const [band, setBand] = useState<BandState>(INITIAL_BAND_STATE);
  const deviceRef = useRef<BTDevice | null>(null);
  const hrCharRef = useRef<BTCharacteristic | null>(null);
  const simIntervalRef = useRef<number | null>(null);
  const connectTimeoutRef = useRef<number | null>(null);
  const lastLoggedAtRef = useRef<number>(0);
  const autoLogRef = useRef(true);
  const onReadingRef = useRef(onReading);

  useEffect(() => {
    onReadingRef.current = onReading;
  }, [onReading]);

  useEffect(() => {
    autoLogRef.current = band.autoLogReadings;
  }, [band.autoLogReadings]);

  const isBluetoothSupported =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as unknown as BTNavigator).bluetooth);

  const stopSimulation = useCallback(() => {
    if (simIntervalRef.current !== null) {
      window.clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }
    if (connectTimeoutRef.current !== null) {
      window.clearTimeout(connectTimeoutRef.current);
      connectTimeoutRef.current = null;
    }
  }, []);

  const handlePacket = useCallback(
    (
      packet: ParsedHeartRatePacket,
      mode: 'bluetooth' | 'simulated',
      deviceName: string,
    ) => {
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();

      setBand((prev) => ({
        ...prev,
        liveBpm: packet.bpm,
        sensorContact: packet.sensorContact,
        rrIntervalMs: packet.rrIntervalMs,
        lastPacketAt: nowIso,
        packetsReceived: prev.packetsReceived + 1,
        signalPercent:
          mode === 'simulated'
            ? Math.max(76, Math.min(98, (prev.signalPercent ?? 90) + Math.round((Math.random() - 0.5) * 4)))
            : prev.signalPercent,
      }));

      // Save to history at most once every 4 seconds so the chart stays clean
      if (autoLogRef.current && nowMs - lastLoggedAtRef.current >= 4000) {
        lastLoggedAtRef.current = nowMs;
        onReadingRef.current(
          packet.bpm,
          mode === 'bluetooth' ? 'BAND' : 'SIMULATED',
          mode === 'bluetooth'
            ? `${deviceName} (BLE)`
            : `${deviceName} (Demo band)`,
        );
      }
    },
    [],
  );

  const disconnect = useCallback(() => {
    stopSimulation();

    if (hrCharRef.current) {
      try {
        hrCharRef.current.stopNotifications().catch(() => {});
      } catch {
        // Ignore cleanup errors
      }
      hrCharRef.current = null;
    }

    if (deviceRef.current?.gatt?.connected) {
      try {
        deviceRef.current.gatt.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    }
    deviceRef.current = null;
    lastLoggedAtRef.current = 0;

    setBand((prev) => ({
      ...INITIAL_BAND_STATE,
      autoLogReadings: prev.autoLogReadings,
    }));
  }, [stopSimulation]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSimulation();
      if (deviceRef.current?.gatt?.connected) {
        try {
          deviceRef.current.gatt.disconnect();
        } catch {
          // Ignore
        }
      }
    };
  }, [stopSimulation]);

  const connectBluetoothBand = useCallback(async () => {
    const bt = (navigator as unknown as BTNavigator).bluetooth;
    if (!bt) {
      setBand((prev) => ({
        ...prev,
        status: 'error',
        errorMessage:
          'Web Bluetooth is not available in this browser. Use Chrome or Edge on desktop/Android, or try the simulated band below.',
      }));
      return;
    }

    disconnect();
    setBand((prev) => ({
      ...prev,
      status: 'scanning',
      errorMessage: null,
    }));

    try {
      const device = await bt.requestDevice({
        filters: [{ services: ['heart_rate'] }],
        optionalServices: ['battery_service', 'device_information'],
      });

      deviceRef.current = device;
      const resolvedName = device.name || 'Wireless HR Band';

      setBand((prev) => ({
        ...prev,
        status: 'connecting',
        deviceName: resolvedName,
        deviceId: device.id,
        mode: 'bluetooth',
      }));

      const onDisconnected = () => {
        setBand((prev) => ({
          ...INITIAL_BAND_STATE,
          autoLogReadings: prev.autoLogReadings,
          errorMessage: `${resolvedName} disconnected.`,
          status: 'error',
        }));
      };
      device.addEventListener('gattserverdisconnected', onDisconnected);

      if (!device.gatt) {
        throw new Error('Selected device does not expose a GATT heart rate server.');
      }

      const server = await device.gatt.connect();
      const hrService = await server.getPrimaryService('heart_rate');
      const hrChar = await hrService.getCharacteristic('heart_rate_measurement');
      hrCharRef.current = hrChar;

      let batteryLevel: number | null = null;
      try {
        const batteryService = await server.getPrimaryService('battery_service');
        const batteryChar = await batteryService.getCharacteristic('battery_level');
        const batteryView = await batteryChar.readValue();
        batteryLevel = batteryView.getUint8(0);
      } catch {
        // Optional service — some bands omit battery level
      }

      hrChar.addEventListener('characteristicvaluechanged', (event) => {
        const target = event.target as BTCharacteristic;
        if (!target.value) return;
        const packet = parseHeartRateMeasurement(target.value);
        if (packet.bpm >= 25 && packet.bpm <= 240) {
          handlePacket(packet, 'bluetooth', resolvedName);
        }
      });

      await hrChar.startNotifications();

      setBand((prev) => ({
        ...prev,
        status: 'connected',
        mode: 'bluetooth',
        deviceName: resolvedName,
        deviceId: device.id,
        batteryLevel,
        signalPercent: 92,
        errorMessage: null,
      }));
    } catch (err) {
      const error = err as Error & { name?: string };
      if (error?.name === 'NotFoundError') {
        // User cancelled the Bluetooth device picker
        setBand((prev) => ({
          ...prev,
          status: 'disconnected',
          errorMessage: null,
        }));
        return;
      }

      const message =
        error?.name === 'SecurityError' ||
        /permissions policy|disallowed/i.test(error?.message || '')
          ? 'Bluetooth scanning is blocked inside this embedded preview window. Open the app in a standalone Chrome/Edge tab for real pairing, or test with the simulated band.'
          : error?.message || 'Unable to connect to the wireless band.';

      setBand((prev) => ({
        ...prev,
        status: 'error',
        mode: 'none',
        errorMessage: message,
      }));
    }
  }, [disconnect, handlePacket]);

  const connectSimulatedBand = useCallback(
    (deviceName = 'PulseBand S2') => {
      disconnect();
      setBand((prev) => ({
        ...prev,
        status: 'connecting',
        mode: 'simulated',
        deviceName,
        deviceId: 'demo-ble-s2',
        errorMessage: null,
      }));

      connectTimeoutRef.current = window.setTimeout(() => {
        let baseBpm = 64;
        setBand((prev) => ({
          ...prev,
          status: 'connected',
          mode: 'simulated',
          deviceName,
          deviceId: 'demo-ble-s2',
          batteryLevel: 86,
          signalPercent: 91,
          sensorContact: 'detected',
          errorMessage: null,
        }));

        const emit = () => {
          const drift = Math.round((Math.random() - 0.5) * 4);
          baseBpm = Math.max(56, Math.min(82, baseBpm + drift));
          const rrIntervalMs = Math.round(60000 / baseBpm + (Math.random() - 0.5) * 28);
          handlePacket(
            {
              bpm: baseBpm,
              sensorContact: 'detected',
              rrIntervalMs,
            },
            'simulated',
            deviceName,
          );
        };

        emit();
        simIntervalRef.current = window.setInterval(emit, 1800);
      }, 900);
    },
    [disconnect, handlePacket],
  );

  const toggleAutoLog = useCallback(() => {
    setBand((prev) => ({ ...prev, autoLogReadings: !prev.autoLogReadings }));
  }, []);

  const clearError = useCallback(() => {
    setBand((prev) => ({ ...prev, errorMessage: null, status: prev.mode === 'none' ? 'disconnected' : prev.status }));
  }, []);

  return {
    band,
    isBluetoothSupported,
    connectBluetoothBand,
    connectSimulatedBand,
    disconnect,
    toggleAutoLog,
    clearError,
  };
}
