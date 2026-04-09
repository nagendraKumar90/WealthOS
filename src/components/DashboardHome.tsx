'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Page } from '@/app/page';
import BloombergSignals from './BloombergSignals';

interface CryptoPrice {
  sgd: number; usd: number; change24h: number;
}

interface DashData {
  crypto: Record<string, CryptoPrice>;
  fearGreed: { value: number; label: string };
  portfolioSummary: { totalValue: number; monthlyIncome: number; openTrades: number };
}

const FMT = (n: number, decimals = 0) =>
  n.toLocaleString('en-SG', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

const SALARY = 10800;

const INCOME_MILESTONES = [
  { label: 'S$500/mo',   target: 500,   desc: 'First machine income' },
  { label: 'S$1,000/mo', target: 1000,  desc: 'Rent covered' },
  { label: 'S$3,000/mo', target: 3000,  desc: '28% of salary' },
  { label: 'S$5,500/mo', target: 5500,  desc: '51% of salary' },
  { label: 'S$10,800/mo',target: SALARY, desc: 'Salary replaced' },
];

export default function DashboardHome({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const [data, setData] = useState<DashData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIncome] = useState(0); // grows as we log real income

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/market');
      const json = await res.json();
      setData(json);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const btc = data?.crypto?.BTC;
  const eth = data?.crypto?.ETH;
  const fgValue = data?.fearGreed?.value ?? 50;
  const fgLabel = data?.fearGreed?.label ?? '—';
  const fgColor = fgValue < 25 ? 'text-red-600' : fgValue > 75 ? 'text-amber-600' : 'text-green-600';

  const nextMilestone = INCOME_MILESTONES.find(m => m.target > currentIncome) ?? INCOME_MILESTONES[0];
  const pct = Math.min(100, Math.round(currentIncome / nextMilestone.target * 100));

  return (
    <div className="p-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-medium text-gray-900">Good morning, Nagendra</h1>
          <p className="text-sm text-gray-500">{new Date().toLocaleDateString('en-SG', { weekday:'long', year:'numeric', month:'long', day:'numeric' })} · WealthOS Local</p>
        </div>
        <button onClick={() => load()} className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 text-gray-500 hover:bg-gray-50">
          Refresh prices
        </button>
      </div>

      {/* Top metrics */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Total wealth',         value: 'S$198,000',     sub: '~estimate' },
          { label: 'Monthly salary target', value: `S$${FMT(SALARY)}`,  sub: 'to replace with income' },
          { label: 'Passive income today', value: 'S$0 / month',   sub: 'Building now — machine starts here' },
          { label: 'Annual SRS inflow',    value: '~S$35,000',     sub: 'Personal + UBS contribution' },
        ].map(m => (
          <div key={m.label} className="wos-metric">
            <p className="wos-metric-label">{m.label}</p>
            <p className="wos-metric-value">{m.value}</p>
            <p className="text-xs text-gray-400 mt-1">{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Row 1: Crypto prices + Bloomberg Signals */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="wos-card col-span-2">
          <p className="section-label">Live crypto prices</p>
          {loading ? (
            <p className="text-sm text-gray-400 py-4">Loading prices...</p>
          ) : (
            <div className="space-y-2">
              {[
                { sym: 'BTC', name: 'Bitcoin',   p: btc,  qty: 0.02381111 },
                { sym: 'ETH', name: 'Ethereum',  p: eth,  qty: 0.485982 + 0.1776 },
              ].map(row => {
                const price = row.p?.sgd ?? 0;
                const ch = row.p?.change24h ?? 0;
                const value = price * row.qty;
                return (
                  <div key={row.sym} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-b-0">
                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                      <span className="text-xs font-medium text-gray-600">{row.sym}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{row.name}</p>
                      <p className="text-xs text-gray-500">{row.qty.toFixed(4)} {row.sym}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">S${FMT(price, 2)}</p>
                      <p className={`text-xs ${ch >= 0 ? 'text-up' : 'text-down'}`}>
                        {ch >= 0 ? '+' : ''}{ch.toFixed(2)}% today
                      </p>
                    </div>
                    <div className="text-right min-w-[70px]">
                      <p className="text-sm font-medium text-gray-700">S${FMT(value, 0)}</p>
                      <p className="text-xs text-gray-400">holding</p>
                    </div>
                  </div>
                );
              })}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">Fear & Greed:</span>
                  <span className={`text-xs font-medium ${fgColor}`}>{fgValue} — {fgLabel}</span>
                </div>
                <button onClick={() => onNavigate('signals')} className="text-xs text-blue-600 hover:underline">
                  View NK-ALPHA signals →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bloomberg Signals */}
        <div className="col-span-1">
          <BloombergSignals />
        </div>
      </div>

      {/* Row 2: Passive Income Journey + Quick actions */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        {/* Passive income goal */}
        <div className="wos-card col-span-1">
          <p className="section-label">Passive income journey</p>
          <div className="mb-4">
            <p className="text-2xl font-medium text-gray-900">S${FMT(currentIncome)}</p>
            <p className="text-xs text-gray-500">per month today</p>
          </div>
          <div className="space-y-2">
            {INCOME_MILESTONES.map(m => {
              const done = currentIncome >= m.target;
              const p = Math.min(100, Math.round(currentIncome / m.target * 100));
              return (
                <div key={m.target}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className={done ? 'text-green-700 font-medium' : 'text-gray-600'}>{m.label}</span>
                    <span className="text-gray-400">{p}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill"
                      style={{ width: `${p}%`, background: done ? '#1D9E75' : '#E5E7EB' }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-gray-400 mt-3">Next: {nextMilestone.label} — {nextMilestone.desc} ({pct}% there)</p>
        </div>

        {/* Quick actions */}
        <div className="col-span-2 wos-card">
          <p className="section-label">Pending approvals & quick actions</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Ask AI Wealth Manager anything', action: () => onNavigate('chat'),    cta: 'Open AI chat →',     color: 'bg-gray-900 text-white' },
              { label: 'View live NK-ALPHA signals',     action: () => onNavigate('signals'), cta: 'View signals →',     color: 'bg-gray-50 text-gray-900 border border-gray-200' },
              { label: 'Log today\'s market brief',      action: () => onNavigate('market'),  cta: 'Get market brief →', color: 'bg-gray-50 text-gray-900 border border-gray-200' },
              { label: 'Log passive income received',    action: () => onNavigate('income'),  cta: 'Log income →',       color: 'bg-green-50 text-green-900 border border-green-200' },
            ].map(a => (
              <button key={a.label} onClick={a.action}
                className={`text-left p-3 rounded-lg ${a.color} hover:opacity-90 transition-opacity`}>
                <p className="text-sm font-medium">{a.label}</p>
                <p className="text-xs mt-1 opacity-70">{a.cta}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Approved actions pending execution */}
      <div className="wos-card mt-4">
        <p className="section-label">Approved actions — pending execution</p>
        <div className="space-y-2">
          {[
            { action: 'Sell DOGE, LINK, ADA, BAT, DOT, LTC, CRV, GRT, BAND, SHIB on Coinhako', platform: 'Coinhako', urgency: 'Today' },
            { action: 'Reduce BNB by 50% on Coinhako — reinvest 70% → BTC, 30% → USDC', platform: 'Coinhako', urgency: 'Today' },
            { action: 'Enable ETH staking on Coinbase', platform: 'Coinbase', urgency: 'This week' },
            { action: 'Apply for S$10,000 T-Bills via DBS iBanking', platform: 'DBS', urgency: 'This week' },
            { action: 'Apply for S$10,000 SSBs via DBS iBanking', platform: 'DBS', urgency: 'This week' },
            { action: 'Open Kuvera.in account for India Direct SIPs', platform: 'Kuvera', urgency: 'This week' },
            { action: 'Deploy ₹2,00,000 Tranche 1 into India MFs', platform: 'Groww/Kuvera', urgency: 'This month' },
          ].map(a => (
            <div key={a.action} className="flex items-start gap-3 py-2 border-b border-gray-100 last:border-b-0">
              <div className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0 mt-1.5"></div>
              <p className="flex-1 text-sm text-gray-700">{a.action}</p>
              <span className="text-xs text-gray-400 flex-shrink-0">{a.platform}</span>
              <span className={`text-xs font-medium flex-shrink-0 ${a.urgency === 'Today' ? 'text-red-600' : 'text-amber-600'}`}>
                {a.urgency}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
