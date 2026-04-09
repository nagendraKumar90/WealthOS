'use client';

import { useState, useEffect } from 'react';

const POSITIONS = [
  { type:'crypto',    sym:'BTC',           name:'Bitcoin',                      platform:'Coinhako', currency:'SGD', qty:0.0238,  cost:90644,  price:96100, notes:'Core hold. DCA monthly. Target 60% of crypto.' },
  { type:'crypto',    sym:'ETH',           name:'Ethereum (Coinhako)',           platform:'Coinhako', currency:'SGD', qty:0.486,   cost:2812,   price:3028,  notes:'Migrate to Coinbase for staking. 3.5% yield.' },
  { type:'crypto',    sym:'ETH-CB',        name:'Ethereum (Coinbase)',           platform:'Coinbase', currency:'SGD', qty:0.178,   cost:2812,   price:3028,  notes:'Enable staking immediately.' },
  { type:'crypto',    sym:'BNB',           name:'BNB (reduce 50%)',             platform:'Coinhako', currency:'SGD', qty:0.812,   cost:769,    price:769,   notes:'Sell 50%. Keep only S$312 worth.' },
  { type:'crypto',    sym:'LINK',          name:'Chainlink (keep!)',            platform:'Coinhako', currency:'SGD', qty:13.15,   cost:11.51,  price:15.40, notes:'Oracle infrastructure. Keep S$500 position. Real utility.' },
  { type:'sg_etf',    sym:'CLR',           name:'Lion-Phillip S-REIT ETF',      platform:'POEMS',    currency:'SGD', qty:0,       cost:0,      price:0,     notes:'APPROVED: Buy S$2,000 — pending UBS broker approval.' },
  { type:'sg_reit',   sym:'CLINT',         name:'CapitaLand India Trust',       platform:'POEMS',    currency:'SGD', qty:0,       cost:0,      price:0,     notes:'APPROVED: Buy S$1,500. 8.1% yield. India+SG bridge.' },
  { type:'bond',      sym:'T-BILL',        name:'Singapore T-Bills (6M)',       platform:'DBS',      currency:'SGD', qty:0,       cost:0,      price:0,     notes:'APPROVED: S$10,000. 3.5-4% p.a. Apply via DBS iBanking.' },
  { type:'bond',      sym:'SSB',           name:'Singapore Savings Bonds',      platform:'DBS',      currency:'SGD', qty:0,       cost:0,      price:0,     notes:'APPROVED: S$10,000. Govt guaranteed, step-up yield.' },
  { type:'sg_etf',    sym:'ENDOWUS',       name:'Endowus SRS — iShares S&P500', platform:'Endowus',  currency:'SGD', qty:1,       cost:30000,  price:30708, notes:'S$30K in SRS. Return: +S$708 (3.7%). KEEP. Continue SRS.' },
  { type:'india_mf',  sym:'PPFCG',         name:'Parag Parikh Flexi Cap Direct',platform:'Groww',    currency:'INR', qty:0,       cost:0,      price:0,     notes:'APPROVED Tranche 1: ₹1,00,000. 3Y CAGR 23.65%.' },
  { type:'india_mf',  sym:'HDFCMC',        name:'HDFC Mid Cap Direct',          platform:'Groww',    currency:'INR', qty:0,       cost:0,      price:0,     notes:'APPROVED Tranche 1: ₹75,000. 3Y SIP CAGR 30%+.' },
  { type:'india_mf',  sym:'UTINIFTY',      name:'UTI Nifty 50 Index Direct',    platform:'Groww',    currency:'INR', qty:0,       cost:0,      price:0,     notes:'APPROVED Tranche 1: ₹25,000. Low cost anchor.' },
  { type:'india_mf',  sym:'ABSLFC',        name:'ABSL Flexi Cap (switch→Direct)',platform:'Kuvera',  currency:'INR', qty:0,       cost:0,      price:0,     notes:'Switch from HDFC Bank Regular to Kuvera Direct. ER: 1.7%→0.7%.' },
  { type:'india_mf',  sym:'ABSLDI',        name:'ABSL Digital India (→Direct)',  platform:'Kuvera',  currency:'INR', qty:0,       cost:0,      price:0,     notes:'Switch to Direct. ER: 2.2%→0.85%.' },
  { type:'india_mf',  sym:'ABSLMC',        name:'ABSL Midcap (→Direct)',        platform:'Kuvera',  currency:'INR', qty:0,       cost:0,      price:0,     notes:'Switch to Direct. ER: 1.8%→0.8%.' },
  { type:'cash',      sym:'DBS-CASH',      name:'DBS Bank Cash',               platform:'DBS',      currency:'SGD', qty:34000,   cost:1,      price:1,     notes:'S$34K. Deploy S$20K into T-Bills+SSBs. Keep S$10K emergency.' },
  { type:'crypto',    sym:'SELL-LIST',     name:'Sell these: DOGE+ADA+BAT+DOT+LTC+CRV+GRT+BAND+SHIB', platform:'Coinhako', currency:'SGD', qty:0, cost:0, price:0, notes:'APPROVED: Sell all. Reinvest proceeds to BTC 70% + USDC 30%.' },
];

const TYPE_LABELS: Record<string, string> = {
  crypto: 'Crypto', sg_etf: 'SG ETF / SRS', sg_reit: 'SG REIT',
  bond: 'Bonds / T-Bills', india_mf: 'India Mutual Funds', cash: 'Cash',
};

const TYPE_ORDER = ['cash','bond','sg_etf','sg_reit','india_mf','crypto'];

const STATUS_BADGE = (p: typeof POSITIONS[0]) => {
  const v = p.qty * p.price;
  if (v > 0) return <span className="sig-buy">Active</span>;
  if (p.notes.startsWith('APPROVED')) return <span className="sig-watch">Approved</span>;
  if (p.notes.startsWith('Switch') || p.notes.startsWith('Sell') || p.notes.startsWith('APPROVED: Sell')) return <span className="sig-sell">Action needed</span>;
  return <span className="sig-neutral">Pending</span>;
};

export default function PortfolioView() {
  const [filter, setFilter] = useState<string>('all');

  const grouped = TYPE_ORDER.reduce((acc, t) => {
    const items = POSITIONS.filter(p => p.type === t && (filter === 'all' || p.type === filter));
    if (items.length) acc[t] = items;
    return acc;
  }, {} as Record<string, typeof POSITIONS>);

  const totalSGD = POSITIONS.filter(p => p.currency === 'SGD').reduce((s, p) => s + p.qty * (p.price || p.cost), 0);
  const totalCrypto = POSITIONS.filter(p => p.type === 'crypto' && p.price > 0).reduce((s, p) => s + p.qty * p.price, 0);

  return (
    <div className="p-6 max-w-6xl">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-medium text-gray-900">Portfolio</h2>
          <p className="text-sm text-gray-500">All holdings — Singapore + India + Crypto · Updated April 2026</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Total SGD:</span>
          <span className="font-medium">S${Math.round(totalSGD).toLocaleString()}</span>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        <div className="wos-metric"><p className="wos-metric-label">Liquid crypto</p><p className="wos-metric-value">S${Math.round(totalCrypto).toLocaleString()}</p></div>
        <div className="wos-metric"><p className="wos-metric-label">Endowus SRS</p><p className="wos-metric-value">S$30,708</p><p className="text-xs text-green-600 mt-1">+S$708 (+3.7%)</p></div>
        <div className="wos-metric"><p className="wos-metric-label">DBS cash</p><p className="wos-metric-value">S$34,000</p><p className="text-xs text-amber-600 mt-1">Deploy S$20K urgently</p></div>
        <div className="wos-metric"><p className="wos-metric-label">Approved deployments</p><p className="wos-metric-value">S$32K +₹2L</p><p className="text-xs text-gray-400 mt-1">Waiting to execute</p></div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-4">
        {['all', ...TYPE_ORDER].map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filter === t ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {t === 'all' ? 'All' : TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Tables grouped by type */}
      {Object.entries(grouped).map(([type, items]) => (
        <div key={type} className="wos-card mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="section-label">{TYPE_LABELS[type]}</p>
            <span className="text-xs text-gray-400">{items.length} position{items.length > 1 ? 's' : ''}</span>
          </div>
          <table className="wos-table">
            <thead>
              <tr>
                <th>Asset</th><th>Platform</th><th>Qty / Value</th>
                <th>Avg cost</th><th>Current</th><th>P&L</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map(p => {
                const value = p.qty * p.price;
                const cost  = p.qty * p.cost;
                const pnl   = value - cost;
                const pnlPct = cost > 0 ? (pnl / cost * 100) : 0;
                return (
                  <tr key={p.sym}>
                    <td>
                      <p className="font-medium text-gray-900">{p.sym}</p>
                      <p className="text-xs text-gray-400">{p.name}</p>
                    </td>
                    <td className="text-gray-600">{p.platform}</td>
                    <td className="font-mono text-xs">
                      {p.qty > 0 ? p.qty.toFixed(4) : '—'}
                      {value > 0 && <p className="text-gray-400">S${Math.round(value).toLocaleString()}</p>}
                    </td>
                    <td className="text-gray-600">
                      {p.cost > 0 ? (p.currency === 'INR' ? '₹' : 'S$') + p.cost.toLocaleString() : '—'}
                    </td>
                    <td className="text-gray-600">
                      {p.price > 0 ? (p.currency === 'INR' ? '₹' : 'S$') + p.price.toLocaleString() : '—'}
                    </td>
                    <td>
                      {pnl !== 0 ? (
                        <span className={pnl >= 0 ? 'text-green-700 font-medium' : 'text-red-700 font-medium'}>
                          {pnl >= 0 ? '+' : ''}S${Math.round(Math.abs(pnl)).toLocaleString()}
                          <span className="text-xs ml-1">({pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(1)}%)</span>
                        </span>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                    <td>
                      <div className="flex flex-col gap-0.5">
                        {STATUS_BADGE(p)}
                        <p className="text-xs text-gray-400 leading-tight max-w-xs truncate" title={p.notes}>{p.notes}</p>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
