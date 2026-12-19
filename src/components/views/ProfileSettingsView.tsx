import { FormEvent, useEffect, useState } from 'react';
import { Check, Info, RotateCcw, Smartphone } from 'lucide-react';
import {
  AlertThresholds,
  NavTab,
  UserPreferences,
  UserProfile,
} from '../../types';
import { PWAInstallButton } from '../PWAInstallButton';

interface ProfileSettingsViewProps {
  profile: UserProfile;
  thresholds: AlertThresholds;
  preferences: UserPreferences;
  demoMode: boolean;
  onUpdateProfile: (profile: UserProfile) => void;
  onUpdateThresholds: (thresholds: AlertThresholds) => void;
  onUpdatePreferences: (preferences: UserPreferences) => void;
  onToggleDemoMode: () => void;
  onNavigate: (tab: NavTab) => void;
  onResetAll: () => void;
}

export function ProfileSettingsView({
  profile,
  thresholds,
  preferences,
  demoMode,
  onUpdateProfile,
  onUpdateThresholds,
  onUpdatePreferences,
  onToggleDemoMode,
  onNavigate,
  onResetAll,
}: ProfileSettingsViewProps) {
  const [formProfile, setFormProfile] = useState(profile);
  const [formThresholds, setFormThresholds] = useState(thresholds);
  const [formPrefs, setFormPrefs] = useState(preferences);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setFormProfile(profile);
  }, [profile]);

  useEffect(() => {
    setFormThresholds(thresholds);
  }, [thresholds]);

  useEffect(() => {
    setFormPrefs(preferences);
  }, [preferences]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...formProfile,
      fullName: formProfile.fullName.trim() || 'Rajan Ram',
      accountType: formProfile.accountType.trim() || 'Personal account',
    });
    const low = Math.max(30, Math.min(70, Number(formThresholds.lowBpm) || 50));
    const elevated = Math.max(
      low + 15,
      Math.min(130, Number(formThresholds.elevatedBpm) || 95),
    );
    const high = Math.max(
      elevated + 10,
      Math.min(200, Number(formThresholds.highBpm) || 120),
    );
    onUpdateThresholds({ lowBpm: low, elevatedBpm: elevated, highBpm: high });
    onUpdatePreferences(formPrefs);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#eef6f8]">
            Profile &amp; Settings
          </h1>
          <p className="mt-1 text-[13.5px] text-[#7f9aa6]">
            Edit your personal details, alert thresholds, and display preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('about')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#82b4c8]/20 bg-[#132533] px-3.5 py-2 text-[12.5px] font-semibold text-[#d4e5ec] hover:bg-[#193042] transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Info className="h-4 w-4 text-[#5be3c8]" />
          <span>About Pulse Guard</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div className="pg-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-[16px] font-semibold text-[#eef6f8]">
            User details
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12.5px] font-medium text-[#9fb5c0]">
                Full name
              </label>
              <input
                type="text"
                value={formProfile.fullName}
                onChange={(e) =>
                  setFormProfile({ ...formProfile, fullName: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2.5 text-[13.5px] text-[#eef6f8] focus:border-[#5be3c8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#9fb5c0]">
                Account label
              </label>
              <input
                type="text"
                value={formProfile.accountType}
                onChange={(e) =>
                  setFormProfile({
                    ...formProfile,
                    accountType: e.target.value,
                  })
                }
                placeholder="Personal account"
                className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2.5 text-[13.5px] text-[#eef6f8] focus:border-[#5be3c8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#9fb5c0]">
                Email
              </label>
              <input
                type="email"
                value={formProfile.email}
                onChange={(e) =>
                  setFormProfile({ ...formProfile, email: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2.5 text-[13.5px] text-[#eef6f8] focus:border-[#5be3c8] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12.5px] font-medium text-[#9fb5c0]">
                  Age
                </label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={formProfile.age}
                  onChange={(e) =>
                    setFormProfile({
                      ...formProfile,
                      age: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2.5 font-mono text-[13.5px] text-[#eef6f8] focus:border-[#5be3c8] focus:outline-none tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[#9fb5c0]">
                  Resting BPM
                </label>
                <input
                  type="number"
                  min={35}
                  max={110}
                  value={formProfile.restingBaseline}
                  onChange={(e) =>
                    setFormProfile({
                      ...formProfile,
                      restingBaseline: Number(e.target.value) || 60,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2.5 font-mono text-[13.5px] text-[#eef6f8] focus:border-[#5be3c8] focus:outline-none tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pg-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-[16px] font-semibold text-[#eef6f8]">
            Heart rate thresholds
          </h2>
          <p className="text-[12.5px] text-[#7f9aa6]">
            Customize how readings are categorized across the dashboard and history log.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-[12.5px] font-medium text-[#67c4f5]">
                Low below (BPM)
              </label>
              <input
                type="number"
                min={30}
                max={70}
                value={formThresholds.lowBpm}
                onChange={(e) =>
                  setFormThresholds({
                    ...formThresholds,
                    lowBpm: Number(e.target.value),
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2.5 font-mono text-[14px] text-[#eef6f8] focus:border-[#67c4f5] focus:outline-none tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#f0b45b]">
                Elevated at (BPM)
              </label>
              <input
                type="number"
                min={75}
                max={130}
                value={formThresholds.elevatedBpm}
                onChange={(e) =>
                  setFormThresholds({
                    ...formThresholds,
                    elevatedBpm: Number(e.target.value),
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2.5 font-mono text-[14px] text-[#eef6f8] focus:border-[#f0b45b] focus:outline-none tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#f06d83]">
                High at (BPM)
              </label>
              <input
                type="number"
                min={100}
                max={200}
                value={formThresholds.highBpm}
                onChange={(e) =>
                  setFormThresholds({
                    ...formThresholds,
                    highBpm: Number(e.target.value),
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2.5 font-mono text-[14px] text-[#eef6f8] focus:border-[#f06d83] focus:outline-none tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="pg-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-[16px] font-semibold text-[#eef6f8]">
            Preferences
          </h2>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[13.5px] font-medium text-[#eef6f8]">
                Default dashboard chart range
              </p>
              <p className="text-[12px] text-[#7f9aa6]">
                Time range shown initially on the Heart rate overview card.
              </p>
            </div>
            <select
              aria-label="Default dashboard chart range"
              value={formPrefs.defaultChartRange}
              onChange={(e) =>
                setFormPrefs({
                  ...formPrefs,
                  defaultChartRange: e.target.value as 'today' | 'week' | 'all',
                })
              }
              className="rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2 text-[13px] font-medium text-[#d4e5ec] focus:border-[#5be3c8] focus:outline-none cursor-pointer"
            >
              <option value="today">Today</option>
              <option value="week">Last 7 days</option>
              <option value="all">All readings</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[#82b4c8]/10 pt-4">
            <div>
              <p className="text-[13.5px] font-medium text-[#eef6f8]">
                Simulated alert chime
              </p>
              <p className="text-[12px] text-[#7f9aa6]">
                Plays a soft audio tone when a simulated SOS alert starts.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formPrefs.soundAlerts}
              onClick={() =>
                setFormPrefs({
                  ...formPrefs,
                  soundAlerts: !formPrefs.soundAlerts,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                formPrefs.soundAlerts
                  ? 'border-[#5be3c8]/60 bg-[#5be3c8]/25'
                  : 'border-[#82b4c8]/25 bg-[#1b2e3b]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                  formPrefs.soundAlerts
                    ? 'translate-x-5.5 bg-[#5be3c8]'
                    : 'translate-x-1 bg-[#8aa3af]'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[#82b4c8]/10 pt-4">
            <div>
              <p className="text-[13.5px] font-medium text-[#eef6f8]">
                Show wellness disclaimer on Dashboard
              </p>
              <p className="text-[12px] text-[#7f9aa6]">
                Displays the prototype disclaimer notice below Recent readings.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formPrefs.showDisclaimer}
              onClick={() =>
                setFormPrefs({
                  ...formPrefs,
                  showDisclaimer: !formPrefs.showDisclaimer,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                formPrefs.showDisclaimer
                  ? 'border-[#5be3c8]/60 bg-[#5be3c8]/25'
                  : 'border-[#82b4c8]/25 bg-[#1b2e3b]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                  formPrefs.showDisclaimer
                    ? 'translate-x-5.5 bg-[#5be3c8]'
                    : 'translate-x-1 bg-[#8aa3af]'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[#82b4c8]/10 pt-4">
            <div>
              <p className="text-[13.5px] font-medium text-[#eef6f8]">
                Show DEMO DATA badge
              </p>
              <p className="text-[12px] text-[#7f9aa6]">
                Highlights simulated readings in the top header and dashboard card.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={demoMode}
              onClick={onToggleDemoMode}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                demoMode
                  ? 'border-[#f0b45b]/60 bg-[#f0b45b]/25'
                  : 'border-[#82b4c8]/25 bg-[#1b2e3b]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                  demoMode
                    ? 'translate-x-5.5 bg-[#f0b45b]'
                    : 'translate-x-1 bg-[#8aa3af]'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e55d73]/30 bg-[#e55d73]/10 px-4 py-2 text-[13px] font-medium text-[#f06d83] hover:bg-[#e55d73]/18 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset demo data</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#5be3c8] px-5 py-2.5 text-[13.5px] font-semibold text-[#07211d] hover:bg-[#70ead2] transition-colors cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check className="h-4 w-4" />
                <span>Saved</span>
              </>
            ) : (
              <span>Save changes</span>
            )}
          </button>
        </div>
      </form>

      {/* Installable PWA card */}
      <div className="pg-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5be3c8]/12 text-[#5be3c8]">
            <Smartphone className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[15.5px] font-semibold text-[#eef6f8]">
              Install Pulse Guard app
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#7f9aa6]">
              Add to your Android or desktop home screen for full-screen launch and offline access to your saved data.
            </p>
          </div>
        </div>
        <div className="shrink-0">
          <PWAInstallButton variant="card" />
        </div>
      </div>
    </div>
  );
}
