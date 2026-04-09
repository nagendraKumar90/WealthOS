'use client';
// TradeLog.tsx
import { useState } from 'react';

const TRADES = [
  { date:'2026-04-08', asset:'BTC',  dir:'BUY',   amount:'S$734',   platform:'Coinhako', paper:false, reason:'Reinvest 70% of altcoin proceeds into BTC core position.',  status:'PENDING', pnl:'+S$34' },
  { date:'2026-04-08', asset:'DOGE', dir:'SELL',   amount:'S$358.90',platform:'Coinhako', paper:false, reason:'Meme coin — no thesis. Ceasefire rally exit window.',        status:'PENDING', pnl:'—' },
  { date:'2026-04-08', asset:'LINK', dir:'SELL',   amount:'S$151.48',platform:'Coinhako', paper:false, reason:'Reduce to S$500 clean position only.',                       status:'PENDING', pnl:'—' },
  { date:'2026-04-08', asset:'ADA',  dir:'SELL',   amount:'S$124.18',platform:'Coinhako', paper:false, reason:'No competitive moat. Altcoin rally exit.',                   status:'PENDING', pnl:'—' },
  { date:'2026-04-08', asset:'BTC',  dir:'LONG',   amount:'S$4,580', platform:'Coinhako', paper:true,  reason:'NK-ALPHA: Fear&Greed 11, CMF positive. Entry S$91,600.',      status:'OPEN',    pnl:'+S$225' },
  { date:'2026-04-08', asset:'ETH',  dir:'HOLD',   amount:'S$1,867', platform:'Multi',    paper:true,  reason:'Outperforming BTC. OI rising. Enable Coinbase staking.',      status:'OPEN',    pnl:'+S$105' },
  { date:'2026-04-08', asset:'NIFTY',dir:'WATCH',  amount:'—',       platform:'Zerodha',  paper:true,  reason:'RSI 30.6 oversold. Wait for close above 22,900 on volume.',  status:'WATCH',   pnl:'—' },
];

const DIR_STYLE: Record<string, string> = {
  BUY:'sig-buy', SELL:'sig-sell', LONG:'sig-strong-buy',
  HOLD:'sig-buy', WATCH:'sig-watch', SHORT:'sig-sell',
};
const STATUS_STYLE: Record<string, string> = {
  PENDING:'sig-watch', OPEN:'sig-buy', WATCH:'sig-neutral',
  CLOSED:'sig-neutral', CANCELLED:'sig-sell',
};

export default function TradeLog() {
  const [showPaper, setShowPaper] = useState(true);
  const [showReal, setShowReal] = useState(true);

  const filtered = TRADES.filter(t => (t.paper && showPaper) || (!t.paper && showReal));
  const paperPnL = 330;

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-medium text-gray-900">Trade log</h2>
          <p className="text-sm text-gray-500">All approved trades — real and paper · NK-ALPHA paper P&L this week: <span className="text-green-700 font-medium">+S${paperPnL}</span></p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <label className="flex items-center gap-1.5 text-gray-600 cursor-pointer">
            <input type="checkbox" checked={showReal} onChange={e => setShowReal(e.target.checked)} /> Real trades
          </label>
          <label className="flex items-center gap-1.5 text-gray-600 cursor-pointer">
            <input type="checkbox" checked={showPaper} onChange={e => setShowPaper(e.target.checked)} /> Paper trades
          </label>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="wos-metric"><p className="wos-metric-label">Paper P&L this week</p><p className="wos-metric-value text-green-700">+S${paperPnL}</p></div>
        <div className="wos-metric"><p className="wos-metric-label">Open positions</p><p className="wos-metric-value">2 paper · 7 real pending</p></div>
        <div className="wos-metric"><p className="wos-metric-label">Approval status</p><p className="wos-metric-value">All approved by NK</p></div>
      </div>

      <div className="wos-card">
        <table className="wos-table">
          <thead>
            <tr><th>Date</th><th>Asset</th><th>Action</th><th>Amount</th><th>Platform</th><th>Type</th><th>Reason</th><th>Status</th><th>P&L</th></tr>
          </thead>
          <tbody>
            {filtered.map((t, i) => (
              <tr key={i}>
                <td className="text-gray-500 font-mono text-xs">{t.date}</td>
                <td className="font-medium">{t.asset}</td>
                <td><span className={DIR_STYLE[t.dir] ?? 'sig-neutral'}>{t.dir}</span></td>
                <td className="font-mono text-xs">{t.amount}</td>
                <td className="text-gray-500 text-xs">{t.platform}</td>
                <td><span className={t.paper ? 'sig-neutral' : 'sig-buy'}>{t.paper ? 'Paper' : 'Real'}</span></td>
                <td className="text-gray-500 text-xs max-w-xs">{t.reason}</td>
                <td><span className={STATUS_STYLE[t.status] ?? 'sig-neutral'}>{t.status}</span></td>
                <td className={t.pnl.startsWith('+') ? 'text-green-700 font-medium font-mono text-xs' : 'text-gray-400 text-xs'}>{t.pnl}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="wos-card mt-4 border-amber-200 bg-amber-50">
        <p className="text-sm font-medium text-amber-800 mb-2">Next trades awaiting your execution</p>
        <div className="space-y-1">
          {['Sell DOGE on Coinhako (S$358.90)', 'Sell ADA on Coinhako (S$124.18)', 'Sell BAT, DOT, LTC, CRV, GRT, BAND, SHIB', 'Reduce BNB by 50%', 'Buy BTC with 70% of proceeds', 'Enable ETH staking on Coinbase'].map(a => (
            <div key={a} className="flex items-center gap-2 text-sm text-amber-700">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
              {a}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
