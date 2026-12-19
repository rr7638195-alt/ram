import {
  Activity,
  Bluetooth,
  HeartHandshake,
  Info,
  LayoutGrid,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { NavTab, UserProfile } from '../types';
import { getInitials } from '../data/defaults';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  profile: UserProfile;
  bandConnected?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'monitoring', label: 'Live Monitoring', icon: Activity },
  { id: 'band', label: 'Wireless Band', icon: Bluetooth },
  { id: 'history', label: 'Health History', icon: TrendingUp },
  { id: 'contacts', label: 'Emergency Contacts', icon: HeartHandshake },
  { id: 'profile', label: 'Profile & Settings', icon: User },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  profile,
  bandConnected = false,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full w-[240px] flex-col bg-[#0b1822] border-r border-[#82b4c8]/12 select-none">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 py-6">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5be3c8] rounded-xl"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5be3c8] text-[#07211d] shadow-[0_0_20px_rgba(91,227,200,0.28)] transition-transform duration-150 group-hover:scale-105">
            <Activity className="h-5 w-5 stroke-[2.5]" />
          </span>
          <span className="flex flex-col leading-[1.08]">
            <span className="text-[15px] font-bold tracking-[0.04em] text-[#eef6f8]">
              PULSE
            </span>
            <span className="text-[14px] font-medium tracking-[0.06em] text-[#9cb6c2]">
              GUARD
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-lg p-1.5 text-[#7f9aa6] hover:bg-white/5 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3 overflow-y-auto">
        <p className="px-3 pb-2.5 pt-2 text-[11px] font-medium tracking-[0.1em] text-[#5e7784] uppercase">
          Workspace
        </p>
        <nav className="space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium transition-all duration-150 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5be3c8] ${
                  isActive
                    ? 'bg-[#5be3c8]/12 text-[#5be3c8] border border-[#5be3c8]/22 shadow-[inset_0_1px_0_rgba(91,227,200,0.08)]'
                    : 'text-[#8ea7b3] border border-transparent hover:bg-white/[0.04] hover:text-[#eef6f8]'
                }`}
              >
                <Icon
                  className={`h-[17px] w-[17px] shrink-0 ${
                    isActive ? 'text-[#5be3c8]' : 'text-[#6c8794]'
                  }`}
                />
                <span className="truncate leading-snug flex-1">{label}</span>
                {id === 'band' && bandConnected && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-[#4ee4be] shadow-[0_0_8px_rgba(78,228,190,0.8)]"
                    aria-label="Band connected"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom notice & profile */}
      <div className="px-3 pb-4 pt-3 space-y-3 mt-auto">
        <PWAInstallButton variant="sidebar" />

        <div className="rounded-xl border border-[#82b4c8]/14 bg-[#0f202c]/70 p-3.5">
          <p className="text-[12.5px] font-semibold text-[#68e6cd]">
            Health, with context
          </p>
          <p className="mt-1.5 text-[11.5px] leading-[1.5] text-[#7f9aa6]">
            This prototype is for wellness awareness, not diagnosis or treatment.
          </p>
          <button
            type="button"
            onClick={() => handleSelect('about')}
            className={`mt-2.5 inline-flex items-center gap-1.5 text-[11.5px] font-medium transition-colors cursor-pointer ${
              activeTab === 'about'
                ? 'text-[#5be3c8]'
                : 'text-[#8ea7b3] hover:text-[#5be3c8]'
            }`}
          >
            <Info className="h-3.5 w-3.5" />
            <span>About Pulse Guard</span>
          </button>
        </div>

        <div className="border-t border-[#82b4c8]/10 pt-3">
          <button
            type="button"
            onClick={() => handleSelect('profile')}
            className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-white/[0.04] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5be3c8]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7ee8d4] text-[12px] font-bold text-[#07211d]">
              {getInitials(profile.fullName)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-[#eef6f8]">
                {profile.fullName}
              </span>
              <span className="block truncate text-[11px] text-[#7f9aa6]">
                {profile.accountType}
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#050b11]/75 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full overflow-hidden rounded-r-3xl shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
