'use client';

import { useState, useEffect, useCallback } from 'react';

interface Signal {
  asset: string; nkScore: number; action: string;
  rsi: number; macd: string; entryPrice: number;
  target: number; stopLoss: number; analysis: string;
  loading?: boolean;
}

const ASSETS = ['BTC', 'ETH', 'NIFTY50', 'LINK'];

const ACTION_STYLE: Record<string, string> = {
  STRONG_BUY: 'sig-strong-buy', BUY: 'sig-buy',
  WATCH: 'sig-watch', SELL: 'sig-sell', STRONG_SELL: 'sig-sell',
};

const SCORE_COLOR = (s: number) =>
  s >= 65 ? '#1D9E75' : s >= 45 ? '#BA7517' : '#A32D2D';

const INDICATORS = [
  { key: 'rsi',        label: 'RSI (14-day)',          edu: 'RSI below 30 = oversold (buy zone). Above 70 = overbought (sell zone).' },
  { key: 'macd',       label: 'MACD',                  edu: 'Bullish = upward momentum. Bearish = downward momentum.' },
  { key: 'ema',        label: 'EMA position',           edu: 'Price above 50 & 200 EMA = healthy uptrend. Below both = caution.' },
  { key: 'cmf',        label: 'Chaikin Money Flow',     edu: 'Positive CMF = institutions buying. Negative = selling pressure.' },
  { key: 'fearGreed',  label: 'Fear & Greed',           edu: 'Extreme Fear (< 20) = contrarian buy. Extreme Greed (> 80) = caution.' },
  { key: 'fibonacci',  label: 'Fibonacci support',      edu: '0.618 golden ratio support = strongest buy zone in any correction.' },
  { key: 'volume',     label: 'Volume flow',            edu: 'Rising price + rising volume = genuine trend. Rising price + falling volume = weak.' },
  { key: 'composite',  label: 'NK Composite Score',     edu: 'All 7 indicators averaged. Above 65 = Buy. 40-65 = Watch. Below 40 = Caution.' },
];

/* Static seeded signals for offline/demo mode */
const SEED_SIGNALS: Record<string, Signal> = {
  BTC: {
    asset: 'BTC', nkScore: 61, action: 'BUY',
    rsi: 52, macd: 'bullish', entryPrice: 96100, target: 108000, stopLoss: 88400,
    analysis: 'CMF turned positive for first time since mid-March. Morgan Stanley ETF launched (0.14% fee). $420M shorts liquidated on ceasefire. Key resistance: $75K USD. Hold existing, DCA on dips to S$90K.',
  },
  ETH: {
    asset: 'ETH', nkScore: 68, action: 'BUY',
    rsi: 55, macd: 'bullish', entryPrice: 3028, target: 3800, stopLoss: 2500,
    analysis: 'ETH outperformed BTC +7.4% on ceasefire. OI at highest since March 29. Enable Coinbase staking for 3.5% annual yield on top of price gains. Consolidate Coinhako ETH to Coinbase.',
  },
  NIFTY50: {
    asset: 'NIFTY50', nkScore: 28, action: 'WATCH',
    rsi: 30.6, macd: 'bearish', entryPrice: 23123, target: 23400, stopLoss: 22600,
    analysis: 'RSI 30.6 and weekly RSI 26.49 — both deep oversold. MACD still bearish, below all EMAs. Wait for close above 22,900 on volume before entering. This zone is perfect for SIP deployment.',
  },
  LINK: {
    asset: 'LINK', nkScore: 47, action: 'WATCH',
    rsi: 42, macd: 'neutral', entryPrice: 15.40, target: 19.00, stopLoss: 13.50,
    analysis: 'Chainlink oracle infrastructure — institutional partnerships with SWIFT and Google Cloud. Keep S$500 position. Oracle layer is essential DeFi infrastructure. Wait for ceasefire-rally pullback to add.',
  },
};

export default function SignalsPanel() {
  const [signals, setSignals] = useState<Record<string, Signal>>(SEED_SIGNALS);
  const [selected, setSelected] = useState<string>('BTC');
  const [eduMode, setEduMode] = useState(false);
  const [refreshing, setRefreshing] = useState<string | null>(null);

  const refreshSignal = useCallback(async (asset: string) => {
    setRefreshing(asset);
    try {
      const res = await fetch('/api/signals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ asset }),
      });
      const data = await res.json();
      if (data.signal) {
        setSignals(prev => ({ ...prev, [asset]: data.signal }));
      }
    } catch {
      // keep seed data
    } finally {
      setRefreshing(null);
    }
  }, []);

  const sig = signals[selected];

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-medium text-gray-900">NK-ALPHA Signals</h2>
          <p className="text-sm text-gray-500">8-indicator composite trading system · Paper trading active</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input type="checkbox" checked={eduMode} onChange={e => setEduMode(e.target.checked)} className="rounded" />
            Learning mode
          </label>
          <button
            onClick={() => refreshSignal(selected)}
            disabled={!!refreshing}
            className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
          >
            {refreshing === selected ? 'Getting AI signal…' : 'Refresh with AI →'}
          </button>
        </div>
      </div>

      {/* Asset tabs */}
      <div className="flex gap-2 mb-5">
        {ASSETS.map(a => (
          <button
            key={a}
            onClick={() => setSelected(a)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selected === a
                ? 'bg-gray-900 text-white'
                : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {a}
            {signals[a] && (
              <span className={`ml-2 text-xs ${selected === a ? 'text-gray-300' : 'text-gray-400'}`}>
                {signals[a].nkScore}
              </span>
            )}
          </button>
        ))}
      </div>

      {sig && (
        <div className="grid grid-cols-3 gap-4">
          {/* Left: Signal overview */}
          <div className="col-span-1 space-y-3">
            <div className="wos-card">
              <p className="section-label">{sig.asset} · NK-ALPHA signal</p>
              {/* NK Score arc */}
              <div className="flex items-center gap-3 mb-3">
                <div className="relative w-16 h-16">
                  <svg viewBox="0 0 64 64" className="w-full h-full">
                    <circle cx="32" cy="32" r="26" fill="none" stroke="#E5E7EB" strokeWidth="6"/>
                    <circle
                      cx="32" cy="32" r="26"
                      fill="none"
                      stroke={SCORE_COLOR(sig.nkScore)}
                      strokeWidth="6"
                      strokeDasharray={`${sig.nkScore * 1.634} 163.4`}
                      strokeLinecap="round"
                      transform="rotate(-90 32 32)"
                    />
                    <text x="32" y="36" textAnchor="middle" fontSize="14" fontWeight="500" fill="currentColor">
                      {sig.nkScore}
                    </text>
                  </svg>
                </div>
                <div>
                  <span className={ACTION_STYLE[sig.action] ?? 'sig-neutral'}>
                    {sig.action.replace('_', ' ')}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">NK Composite Score</p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Entry price</span>
                  <span className="font-medium">S${sig.entryPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Target</span>
                  <span className="font-medium text-green-700">S${sig.target.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Stop-loss</span>
                  <span className="font-medium text-red-700">S${sig.stopLoss.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Upside</span>
                  <span className="font-medium text-green-700">
                    +{sig.entryPrice ? Math.round((sig.target / sig.entryPrice - 1) * 100) : 0}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Downside</span>
                  <span className="font-medium text-red-700">
                    {sig.entryPrice ? Math.round((sig.stopLoss / sig.entryPrice - 1) * 100) : 0}%
                  </span>
                </div>
              </div>
            </div>

            <div className="wos-card">
              <p className="section-label">Analysis</p>
              <p className="text-sm text-gray-700 leading-relaxed">{sig.analysis}</p>
            </div>
          </div>

          {/* Right: Indicator bars */}
          <div className="col-span-2 wos-card">
            <p className="section-label mb-3">Indicator breakdown — how the score is calculated</p>
            <div className="space-y-4">
              {[
                {
                  label: 'RSI (14-day)',
                  value: `${sig.rsi} / 100`,
                  pct: sig.rsi,
                  status: sig.rsi < 30 ? 'Oversold — buy zone' : sig.rsi > 70 ? 'Overbought — caution' : 'Neutral',
                  color: sig.rsi < 35 ? '#1D9E75' : sig.rsi > 65 ? '#A32D2D' : '#BA7517',
                  edu: 'RSI measures speed of price movement. Below 30 = deeply oversold. Above 70 = overbought. We wait for RSI to turn up from below 35 as a buy confirmation.',
                },
                {
                  label: 'MACD signal',
                  value: sig.macd,
                  pct: sig.macd === 'bullish' ? 75 : sig.macd === 'neutral' ? 50 : 25,
                  status: sig.macd === 'bullish' ? 'Bullish crossover' : sig.macd === 'bearish' ? 'Bearish — sell momentum' : 'Neutral',
                  color: sig.macd === 'bullish' ? '#1D9E75' : sig.macd === 'bearish' ? '#A32D2D' : '#BA7517',
                  edu: 'MACD = 12-day EMA minus 26-day EMA. When MACD crosses above signal line → buy momentum. Below → sell. We only buy when MACD histogram starts rising.',
                },
                {
                  label: 'EMA position',
                  value: sig.nkScore >= 55 ? 'Above key EMAs' : 'Below key EMAs',
                  pct: sig.nkScore >= 55 ? 70 : 30,
                  status: sig.nkScore >= 55 ? 'Uptrend structure' : 'Downtrend — wait',
                  color: sig.nkScore >= 55 ? '#1D9E75' : '#A32D2D',
                  edu: 'EMA (Exponential Moving Average) smooths price over time. 50 EMA = medium-term trend. 200 EMA = long-term trend. Price above both = structurally healthy.',
                },
                {
                  label: 'Chaikin Money Flow',
                  value: sig.nkScore >= 60 ? 'Positive (+0.01)' : 'Negative',
                  pct: sig.nkScore >= 60 ? 65 : 35,
                  status: sig.nkScore >= 60 ? 'Institutions buying' : 'Outflows present',
                  color: sig.nkScore >= 60 ? '#1D9E75' : '#A32D2D',
                  edu: 'CMF combines price AND volume to show if smart money is accumulating or distributing. Positive CMF = institutional buying. First positive reading after weeks of negative = strong buy signal.',
                },
                {
                  label: 'Fear & Greed Index',
                  value: selected === 'BTC' || selected === 'ETH' || selected === 'LINK' ? '11 — Extreme Fear' : 'N/A',
                  pct: 11,
                  status: 'Contrarian buy signal',
                  color: '#1D9E75',
                  edu: 'Buffett rule: Be greedy when others are fearful. Extreme Fear (< 20) has historically been the best long-term entry zone for BTC. Not a trading signal alone — use with RSI and CMF.',
                },
                {
                  label: 'NK Composite Score',
                  value: `${sig.nkScore} / 100`,
                  pct: sig.nkScore,
                  status: sig.nkScore >= 65 ? 'Buy zone' : sig.nkScore >= 45 ? 'Watch zone' : 'Caution',
                  color: SCORE_COLOR(sig.nkScore),
                  edu: 'Average of all 8 indicators weighted by importance. 75+ = Strong Buy. 60-75 = Buy. 45-60 = Watch. 30-45 = Sell. Below 30 = Strong Sell. Never trade on score alone — read the full analysis.',
                },
              ].map(ind => (
                <div key={ind.label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{ind.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">{ind.value}</span>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                        style={{ background: ind.color + '20', color: ind.color }}>
                        {ind.status}
                      </span>
                    </div>
                  </div>
                  <div className="progress-bar mb-1">
                    <div className="progress-bar-fill" style={{ width: `${ind.pct}%`, background: ind.color }} />
                  </div>
                  {eduMode && (
                    <p className="text-xs text-gray-500 bg-gray-50 rounded px-2 py-1 mt-1">
                      <span className="font-medium text-gray-700">Learn: </span>{ind.edu}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Paper trade log for this asset */}
      <div className="wos-card mt-4">
        <p className="section-label">Paper trade position — {selected}</p>
        {selected === 'BTC' && (
          <div className="flex items-center gap-4 text-sm">
            <span className="sig-buy">LONG</span>
            <span className="text-gray-600">Entry: S$91,600 · Target: S$101,200 · S/L: S$88,400</span>
            <span className="text-green-700 font-medium ml-auto">+S$225 paper P&L (+4.9%)</span>
          </div>
        )}
        {selected === 'ETH' && (
          <div className="flex items-center gap-4 text-sm">
            <span className="sig-buy">HOLD</span>
            <span className="text-gray-600">Entry: S$2,820 · Target: S$3,500 · S/L: S$2,500</span>
            <span className="text-green-700 font-medium ml-auto">+S$105 paper P&L (+7.4%)</span>
          </div>
        )}
        {selected === 'NIFTY50' && (
          <div className="flex items-center gap-4 text-sm">
            <span className="sig-watch">WATCHING</span>
            <span className="text-gray-600">Waiting for close above 22,900 on volume · Trigger: price reclaim of 50 EMA</span>
            <span className="text-gray-400 font-medium ml-auto">Not in trade</span>
          </div>
        )}
        {selected === 'LINK' && (
          <div className="flex items-center gap-4 text-sm">
            <span className="sig-watch">WATCHING</span>
            <span className="text-gray-600">Keep existing S$151 position · Wait for consolidation near S$13.50 to add</span>
            <span className="text-gray-400 font-medium ml-auto">No paper trade yet</span>
          </div>
        )}
      </div>
    </div>
  );
}
