import {
  Activity,
  Bluetooth,
  HeartHandshake,
  LayoutGrid,
  TrendingUp,
  User,
} from 'lucide-react';
import { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  bandConnected: boolean;
}

const BOTTOM_ITEMS: {
  id: NavTab;
  label: string;
  ariaLabel: string;
  icon: typeof LayoutGrid;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    ariaLabel: 'Dashboard',
    icon: LayoutGrid,
  },
  {
    id: 'monitoring',
    label: 'Live',
    ariaLabel: 'Live Monitoring',
    icon: Activity,
  },
  {
    id: 'band',
    label: 'Band',
    ariaLabel: 'Wireless Band',
    icon: Bluetooth,
  },
  {
    id: 'history',
    label: 'History',
    ariaLabel: 'Health History',
    icon: TrendingUp,
  },
  {
    id: 'contacts',
    label: 'SOS',
    ariaLabel: 'Emergency Contacts',
    icon: HeartHandshake,
  },
  {
    id: 'profile',
    label: 'Profile',
    ariaLabel: 'Profile',
    icon: User,
  },
];

export function BottomNav({
  activeTab,
  onSelectTab,
  bandConnected,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#82b4c8]/14 bg-[#0a1620]/94 backdrop-blur-xl pb-safe lg:hidden shadow-[0_-8px_28px_rgba(3,9,14,0.55)]"
    >
      <div className="mx-auto grid max-w-lg grid-cols-6 items-center px-1 pt-1.5">
        {BOTTOM_ITEMS.map(({ id, label, ariaLabel, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-label={ariaLabel}
              aria-current={isActive ? 'page' : undefined}
              title={ariaLabel}
              onClick={() => onSelectTab(id)}
              className="group flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 transition-transform duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5be3c8]"
            >
              <span
                className={`relative flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-200 ${
                  isActive
                    ? 'bg-[#5be3c8]/18 text-[#5be3c8]'
                    : 'text-[#7f9aa6] group-hover:text-[#d4e5ec]'
                }`}
              >
                <Icon
                  className={`h-[19px] w-[19px] transition-transform duration-150 ${
                    isActive ? 'stroke-[2.3]' : 'stroke-[1.9]'
                  }`}
                />
                {id === 'band' && bandConnected && (
                  <span
                    className="absolute right-2 top-1 h-2 w-2 rounded-full bg-[#4ee4be] ring-2 ring-[#0a1620]"
                    aria-hidden="true"
                  />
                )}
              </span>
              <span
                className={`max-w-full truncate text-[10px] leading-tight tracking-[0.01em] transition-colors ${
                  isActive
                    ? 'font-semibold text-[#5be3c8]'
                    : 'font-medium text-[#7f9aa6]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
