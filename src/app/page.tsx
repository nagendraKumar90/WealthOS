'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import DashboardHome from '@/components/DashboardHome';
import AIChat from '@/components/AIChat';
import SignalsPanel from '@/components/SignalsPanel';
import PortfolioView from '@/components/PortfolioView';
import TradeLog from '@/components/TradeLog';
import IncomeTracker from '@/components/IncomeTracker';
import MarketBrief from '@/components/MarketBrief';

export type Page =
  | 'dashboard'
  | 'chat'
  | 'signals'
  | 'portfolio'
  | 'trades'
  | 'income'
  | 'market';

export default function Home() {
  const [activePage, setActivePage] = useState<Page>('dashboard');

  const pageComponents: Record<Page, React.ReactNode> = {
    dashboard: <DashboardHome onNavigate={setActivePage} />,
    chat:      <AIChat />,
    signals:   <SignalsPanel />,
    portfolio: <PortfolioView />,
    trades:    <TradeLog />,
    income:    <IncomeTracker />,
    market:    <MarketBrief />,
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="flex-1 overflow-y-auto">
        {pageComponents[activePage]}
      </main>
    </div>
  );
}
