import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, Bluetooth, Menu, User } from 'lucide-react';
import { EmergencyContact, NavTab } from './types';
import { usePulseGuardStore } from './hooks/usePulseGuardStore';
import { useWirelessBand } from './hooks/useWirelessBand';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ChartRange } from './components/HeartRateChart';
import { EmergencyAlertModal } from './components/EmergencyAlertModal';
import { ManualReadingModal } from './components/ManualReadingModal';
import { DashboardView } from './components/views/DashboardView';
import { LiveMonitoringView } from './components/views/LiveMonitoringView';
import { WirelessBandView } from './components/views/WirelessBandView';
import { HealthHistoryView } from './components/views/HealthHistoryView';
import { EmergencyContactsView } from './components/views/EmergencyContactsView';
import { ProfileSettingsView } from './components/views/ProfileSettingsView';
import { AboutView } from './components/views/AboutView';

const TAB_TITLES: Record<NavTab, string> = {
  dashboard: 'Dashboard',
  monitoring: 'Live Monitoring',
  band: 'Wireless Band',
  history: 'Health History',
  contacts: 'Emergency Contacts',
  profile: 'Profile & Settings',
  about: 'About Pulse Guard',
};

const VALID_TABS = new Set<NavTab>([
  'dashboard',
  'monitoring',
  'band',
  'history',
  'contacts',
  'profile',
  'about',
]);

function readTabFromHash(): NavTab {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase() as NavTab;
  return VALID_TABS.has(hash) ? hash : 'dashboard';
}

function playSoftAlertChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Audio playback blocked or unavailable
  }
}

export default function App() {
  const {
    state,
    monitoringActive,
    scenario,
    toggleMonitoring,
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
  } = usePulseGuardStore();

  const {
    band,
    isBluetoothSupported,
    connectBluetoothBand,
    connectSimulatedBand,
    disconnect: disconnectBand,
    toggleAutoLog,
  } = useWirelessBand({
    onReading: addReading,
  });

  const [activeTab, setActiveTabState] = useState<NavTab>(readTabFromHash);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chartRange, setChartRange] = useState<ChartRange>(
    state.preferences.defaultChartRange,
  );
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [alertModalState, setAlertModalState] = useState<{
    open: boolean;
    contact: EmergencyContact | null;
  }>({ open: false, contact: null });

  const setActiveTab = useCallback((tab: NavTab) => {
    setActiveTabState(tab);
    const nextHash = `#${tab}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveTabState(readTabFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    setChartRange(state.preferences.defaultChartRange);
  }, [state.preferences.defaultChartRange]);

  const latestReading = useMemo(() => {
    if (state.readings.length === 0) return null;
    return [...state.readings].sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )[0];
  }, [state.readings]);

  const currentBpm =
    band.status === 'connected' && band.liveBpm !== null
      ? band.liveBpm
      : (latestReading?.bpm ?? 60);
  const lastUpdatedIso =
    band.status === 'connected' && band.lastPacketAt
      ? band.lastPacketAt
      : (latestReading?.timestamp ?? new Date().toISOString());

  const primaryContact = useMemo(
    () => state.contacts.find((c) => c.isPrimary) ?? state.contacts[0] ?? null,
    [state.contacts],
  );

  const handleOpenAlert = (contact?: EmergencyContact) => {
    if (state.preferences.soundAlerts) {
      playSoftAlertChime();
    }
    setAlertModalState({
      open: true,
      contact: contact ?? primaryContact,
    });
  };

  return (
    <div className="min-h-screen text-[#eef6f8]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        profile={state.profile}
        bandConnected={band.status === 'connected'}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main layout column shifted right on desktop sidebar */}
      <div className="flex min-h-screen flex-col lg:pl-[240px]">
        {/* Mobile Android-style App Header + Desktop Breadcrumb Bar */}
        <header className="sticky top-0 z-20 flex h-[56px] lg:h-[60px] items-center justify-between border-b border-[#82b4c8]/12 bg-[#09131c]/92 px-3.5 sm:px-6 lg:px-8 backdrop-blur-xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl text-[#8aa3af] hover:bg-white/5 hover:text-[#eef6f8] active:scale-95 transition-all shrink-0 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Mobile brand logo lockup */}
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="lg:hidden flex items-center gap-2.5 min-w-0 cursor-pointer"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#5be3c8] text-[#07211d] shadow-[0_0_16px_rgba(91,227,200,0.28)]">
                <Activity className="h-[18px] w-[18px] stroke-[2.5]" />
              </span>
              <span className="flex flex-col text-left leading-none min-w-0">
                <span className="text-[14px] font-bold tracking-[0.02em] text-[#eef6f8] whitespace-nowrap">
                  Pulse Guard
                </span>
                <span className="mt-0.5 text-[10.5px] font-medium text-[#7f9aa6] truncate">
                  {TAB_TITLES[activeTab]}
                </span>
              </span>
            </button>

            {/* Desktop breadcrumb trail */}
            <div className="hidden lg:flex items-center gap-2 text-[13px] truncate">
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="text-[#7f9aa6] hover:text-[#c7dce4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Pulse Guard
              </button>
              <span className="text-[#4a6470]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#eef6f8] truncate">
                {TAB_TITLES[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('band')}
              title="Manage wireless heart rate band"
              aria-label="Manage wireless band"
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 sm:px-3 text-[11px] font-semibold tracking-[0.03em] whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer ${
                band.status === 'connected'
                  ? 'border-[#5be3c8]/35 bg-[#5be3c8]/14 text-[#5be3c8] hover:bg-[#5be3c8]/20'
                  : 'border-[#82b4c8]/22 bg-[#112230] text-[#9cb6c2] hover:border-[#5be3c8]/35 hover:text-[#eef6f8]'
              }`}
            >
              <Bluetooth className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {band.status === 'connected'
                  ? `${band.deviceName}${band.batteryLevel !== null ? ` · ${band.batteryLevel}%` : ''}`
                  : 'Connect band'}
              </span>
              {band.status === 'connected' && (
                <span className="sm:hidden font-mono text-[10.5px] tabular-nums">
                  {band.batteryLevel !== null ? `${band.batteryLevel}%` : 'ON'}
                </span>
              )}
            </button>

            {state.demoMode && (
              <button
                type="button"
                onClick={() => setActiveTab('about')}
                title="About simulated demo data"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#f0b45b]/35 bg-[#f0b45b]/10 px-2.5 sm:px-3 text-[10.5px] sm:text-[11px] font-semibold tracking-[0.05em] text-[#f0b45b] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#f0b45b]/16 cursor-pointer"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#f0b45b]" />
                <span className="hidden sm:inline">Demo data</span>
                <span className="sm:hidden">Demo</span>
              </button>
            )}

            <PWAInstallButton variant="header" />

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-label="Open profile and settings"
              className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#82b4c8]/22 bg-[#112230] text-[#9bb5c0] transition-colors hover:border-[#5be3c8]/40 hover:text-[#eef6f8] cursor-pointer"
            >
              <User className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Active view container with bottom-nav clearance on mobile */}
        <main className="mx-auto w-full max-w-[1260px] flex-1 px-3.5 pb-24 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pb-8 lg:pt-7">
          <div key={activeTab} className="pg-page-enter">
          {activeTab === 'dashboard' && (
            <DashboardView
              profile={state.profile}
              readings={state.readings}
              thresholds={state.thresholds}
              primaryContact={primaryContact}
              band={band}
              demoMode={state.demoMode}
              showDisclaimer={state.preferences.showDisclaimer}
              monitoringActive={monitoringActive}
              currentBpm={currentBpm}
              lastUpdatedIso={lastUpdatedIso}
              chartRange={chartRange}
              onChartRangeChange={setChartRange}
              onToggleMonitoring={toggleMonitoring}
              onNavigate={setActiveTab}
              onStartAlert={handleOpenAlert}
            />
          )}

          {activeTab === 'monitoring' && (
            <LiveMonitoringView
              currentBpm={currentBpm}
              lastUpdatedIso={lastUpdatedIso}
              monitoringActive={monitoringActive}
              scenario={scenario}
              thresholds={state.thresholds}
              readings={state.readings}
              primaryContact={primaryContact}
              band={band}
              onToggleMonitoring={toggleMonitoring}
              onChangeScenario={setScenario}
              onOpenManualModal={() => setManualModalOpen(true)}
              onOpenBand={() => setActiveTab('band')}
              onStartAlert={handleOpenAlert}
            />
          )}

          {activeTab === 'band' && (
            <WirelessBandView
              band={band}
              isBluetoothSupported={isBluetoothSupported}
              readings={state.readings}
              thresholds={state.thresholds}
              onConnectBluetooth={connectBluetoothBand}
              onConnectSimulated={connectSimulatedBand}
              onDisconnect={disconnectBand}
              onToggleAutoLog={toggleAutoLog}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'history' && (
            <HealthHistoryView
              readings={state.readings}
              thresholds={state.thresholds}
              onOpenManualModal={() => setManualModalOpen(true)}
              onDeleteReading={deleteReading}
              onClearAll={clearReadings}
            />
          )}

          {activeTab === 'contacts' && (
            <EmergencyContactsView
              contacts={state.contacts}
              alertLogs={state.alertLogs}
              currentBpm={currentBpm}
              onAddContact={addContact}
              onUpdateContact={updateContact}
              onSetPrimary={setPrimaryContact}
              onDeleteContact={deleteContact}
              onStartAlert={handleOpenAlert}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileSettingsView
              profile={state.profile}
              thresholds={state.thresholds}
              preferences={state.preferences}
              demoMode={state.demoMode}
              onUpdateProfile={updateProfile}
              onUpdateThresholds={updateThresholds}
              onUpdatePreferences={updatePreferences}
              onToggleDemoMode={toggleDemoMode}
              onNavigate={setActiveTab}
              onResetAll={resetAll}
            />
          )}

          {activeTab === 'about' && <AboutView thresholds={state.thresholds} />}
          </div>
        </main>
      </div>

      {/* Android-style bottom navigation bar on mobile/tablet */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        bandConnected={band.status === 'connected'}
      />

      {/* Offline status indicator */}
      <OfflineIndicator />

      {/* Modals */}
      <EmergencyAlertModal
        open={alertModalState.open}
        contact={alertModalState.contact}
        allContacts={state.contacts}
        currentBpm={currentBpm}
        onClose={() => setAlertModalState({ open: false, contact: null })}
        onLogAlert={(outcome, contact) =>
          logSimulatedAlert(outcome, contact, currentBpm)
        }
      />

      <ManualReadingModal
        open={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        onAdd={addManualReading}
      />
    </div>
  );
}
