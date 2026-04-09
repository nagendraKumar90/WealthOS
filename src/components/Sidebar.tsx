'use client';

import type { Page } from '@/app/page';

const NAV_ITEMS: Array<{ id: Page; label: string; icon: string; badge?: string }> = [
  { id: 'dashboard', label: 'Dashboard',       icon: '⬛' },
  { id: 'chat',      label: 'AI Advisor',       icon: '◈',  badge: 'LIVE' },
  { id: 'signals',   label: 'NK-ALPHA Signals', icon: '◉' },
  { id: 'market',    label: 'Market Brief',     icon: '◎' },
  { id: 'portfolio', label: 'Portfolio',        icon: '◐' },
  { id: 'trades',    label: 'Trade Log',        icon: '◑' },
  { id: 'income',    label: 'Passive Income',   icon: '◒' },
];

interface Props {
  activePage: Page;
  onNavigate: (p: Page) => void;
}

export default function Sidebar({ activePage, onNavigate }: Props) {
  return (
    <aside className="w-56 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gray-900 flex items-center justify-center">
            <span className="text-white text-xs font-medium">W</span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900 leading-none">WealthOS</p>
            <p className="text-xs text-gray-400 leading-none mt-0.5">NK-ALPHA v1.0</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="section-label px-1 mb-3">Navigation</p>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`nav-link w-full ${activePage === item.id ? 'active' : ''}`}
          >
            <span className="text-base leading-none">{item.icon}</span>
            <span className="flex-1 text-left">{item.label}</span>
            {item.badge && (
              <span className="text-xs bg-green-100 text-green-800 px-1.5 py-0.5 rounded font-medium">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* User */}
      <div className="px-4 py-4 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-medium">NK</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-900 truncate">Nagendra Kumar</p>
            <p className="text-xs text-gray-400">UBS Singapore</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span className="text-xs text-gray-500">Local · Paper trading active</span>
        </div>
      </div>
    </aside>
  );
}
