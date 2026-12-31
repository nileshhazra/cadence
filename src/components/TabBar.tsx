import React from 'react';
import { CalendarCheck2, Flame, Map, BarChart3, SlidersHorizontal } from 'lucide-react';
import type { TabId } from '../types';

interface TabBarProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  hasSosAlert?: boolean;
  hasActiveLock?: boolean;
}

const TABS: Array<{
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'today', label: 'Today', icon: CalendarCheck2 },
  { id: 'sos', label: 'SOS', icon: Flame },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'weekly', label: 'Weekly', icon: BarChart3 },
  { id: 'settings', label: 'More', icon: SlidersHorizontal },
];

export const TabBar: React.FC<TabBarProps> = ({
  activeTab,
  onSelect,
  hasSosAlert = false,
  hasActiveLock = false,
}) => {
  return (
    <nav
      aria-label="Primary navigation"
      className="paper-tab-bar safe-bottom-dock fixed right-0 bottom-0 left-0 z-40"
    >
      <div className="mx-auto flex max-w-[480px] items-center justify-between px-2 pt-2.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const isSos = tab.id === 'sos';

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className="spring-tap relative flex flex-1 flex-col items-center justify-center gap-1 py-0.5 focus:outline-none"
            >
              {/* Signature Material 3 active tonal pill capsule */}
              <span className="relative flex h-8 w-16 items-center justify-center">
                {isActive && (
                  <span
                    className="m3-nav-pill absolute inset-0 rounded-full"
                    style={{
                      backgroundColor: isSos
                        ? 'var(--accent-danger-bg)'
                        : 'var(--surface-nav-pill)',
                    }}
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={`relative z-10 h-[20px] w-[20px] transition-colors duration-200 ${
                    isActive ? 'm3-icon-pop' : ''
                  }`}
                  strokeWidth={isActive ? 2.2 : 1.75}
                />
                {isSos && (hasSosAlert || hasActiveLock) && !isActive && (
                  <span
                    className="absolute top-1 right-4 h-2 w-2 rounded-full"
                    style={{ backgroundColor: '#ea4335' }}
                    aria-hidden="true"
                  />
                )}
              </span>

              <span
                className={`text-[11px] leading-none transition-colors duration-200 ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
                style={{
                  color: isActive
                    ? isSos
                      ? 'var(--accent-danger)'
                      : 'var(--bg-text)'
                    : 'var(--bg-text-muted)',
                }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
