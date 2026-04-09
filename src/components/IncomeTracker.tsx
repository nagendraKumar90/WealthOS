'use client';
// IncomeTracker.tsx
import { useState } from 'react';

const SALARY = 10800;
const PROJECTED = [
  { year:'2026 (Y1)', monthly:525,  pct:5,   note:'Building phase' },
  { year:'2027 (Y2)', monthly:1150, pct:11,  note:'Compounding' },
  { year:'2028 (Y3)', monthly:2000, pct:19,  note:'Portfolio matures' },
  { year:'2030 (Y5)', monthly:3500, pct:32,  note:'Full S$100K' },
  { year:'2033 (Y7)', monthly:6000, pct:56,  note:'Strong income' },
  { year:'2036 (Y10)',monthly:8750, pct:81,  note:'Near target' },
  { year:'2040 (Y14)',monthly:10800,pct:100, note:'Salary replaced' },
];

const SOURCES = [
  { name:'Lion-Phillip S-REIT ETF (CLR)',      yield:'4.9-6%', annual:'S$980-1,200',  freq:'Semi-annual', status:'Approved — pending POEMS' },
  { name:'CapitaLand India Trust (CLINT)',      yield:'8.1%',   annual:'S$1,215',      freq:'Semi-annual', status:'Approved — pending POEMS' },
  { name:'Singapore T-Bills (6M)',              yield:'3.5-4%', annual:'S$350-400',    freq:'Bi-monthly',  status:'Approved — apply via DBS' },
  { name:'Singapore Savings Bonds (SSB)',       yield:'3.2-3.8%',annual:'S$320-380',   freq:'Semi-annual', status:'Approved — apply via DBS' },
  { name:'Endowus SRS — iShares S&P 500',      yield:'7-10%',  annual:'S$2,100-3,000',freq:'Growth only', status:'Active — S$30,708' },
  { name:'ETH staking (Coinbase)',              yield:'3.5%',   annual:'S$65',         freq:'Monthly',     status:'Enable NOW — 5 minutes' },
  { name:'USDC yield (Coinbase)',               yield:'4.5%',   annual:'S$24',         freq:'Monthly',     status:'After crypto restructure' },
  { name:'India MF SWP (future)',               yield:'—',      annual:'₹10,000/mo est',freq:'Monthly',    status:'Year 5+ when corpus > ₹30L' },
];

export default function IncomeTracker() {
  const [logAmount, setLogAmount] = useState('');
  const [logSource, setLogSource] = useState('');
  const [incomeLog, setIncomeLog] = useState<Array<{date:string;source:string;amount:number}>>([]);

  function logIncome() {
    const amt = parseFloat(logAmount);
    if (!logSource || isNaN(amt)) return;
    setIncomeLog(prev => [...prev, { date: new Date().toLocaleDateString('en-SG'), source: logSource, amount: amt }]);
    setLogAmount(''); setLogSource('');
  }

  const totalLogged = incomeLog.reduce((s, i) => s + i.amount, 0);

  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-5">
        <h2 className="text-xl font-medium text-gray-900">Passive income tracker</h2>
        <p className="text-sm text-gray-500">Building towards S${SALARY.toLocaleString()}/month — salary independence</p>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-5">
        <div className="wos-metric"><p className="wos-metric-label">Current monthly income</p><p className="wos-metric-value text-amber-600">S${totalLogged.toFixed(0)}</p></div>
        <div className="wos-metric"><p className="wos-metric-label">Target</p><p className="wos-metric-value">S${SALARY.toLocaleString()}</p></div>
        <div className="wos-metric"><p className="wos-metric-label">% achieved</p><p className="wos-metric-value">{totalLogged > 0 ? Math.round(totalLogged/SALARY*100) : 0}%</p></div>
        <div className="wos-metric"><p className="wos-metric-label">Est. year 1 income</p><p className="wos-metric-value">S$525/mo</p><p className="text-xs text-gray-400 mt-1">once S$20K deployed</p></div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Roadmap */}
        <div className="wos-card">
          <p className="section-label mb-3">Salary replacement roadmap</p>
          <div className="space-y-3">
            {PROJECTED.map(r => (
              <div key={r.year}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-gray-700">{r.year}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">S${r.monthly.toLocaleString()}/mo</span>
                    <span className={r.pct >= 100 ? 'text-green-700 font-medium' : 'text-gray-400'}>{r.pct}%</span>
                  </div>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{
                    width: `${r.pct}%`,
                    background: r.pct >= 100 ? '#1D9E75' : r.pct >= 50 ? '#639922' : r.pct >= 25 ? '#EF9F27' : '#378ADD'
                  }}/>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{r.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Log income + sources */}
        <div className="space-y-4">
          <div className="wos-card">
            <p className="section-label mb-3">Log income received</p>
            <div className="space-y-2">
              <input value={logSource} onChange={e => setLogSource(e.target.value)}
                placeholder="Source (e.g. CLINT dividend)" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              <div className="flex gap-2">
                <input type="number" value={logAmount} onChange={e => setLogAmount(e.target.value)}
                  placeholder="Amount (SGD)" className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                <button onClick={logIncome} className="px-4 py-2 bg-gray-900 text-white text-sm rounded-lg">Log</button>
              </div>
            </div>
            {incomeLog.length > 0 && (
              <div className="mt-3 space-y-1 border-t border-gray-100 pt-3">
                {incomeLog.map((e, i) => (
                  <div key={i} className="flex justify-between text-xs text-gray-600">
                    <span>{e.date} — {e.source}</span>
                    <span className="text-green-700 font-medium">+S${e.amount}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-medium pt-1 border-t border-gray-100">
                  <span>Total logged</span>
                  <span className="text-green-700">+S${totalLogged.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="wos-card">
        <p className="section-label mb-3">All income sources — expected yields</p>
        <table className="wos-table">
          <thead><tr><th>Source</th><th>Yield</th><th>Annual income</th><th>Frequency</th><th>Status</th></tr></thead>
          <tbody>
            {SOURCES.map(s => (
              <tr key={s.name}>
                <td className="font-medium text-gray-800">{s.name}</td>
                <td className="text-green-700 font-medium">{s.yield}</td>
                <td className="text-gray-700">{s.annual}</td>
                <td className="text-gray-500 text-xs">{s.freq}</td>
                <td><span className={s.status.startsWith('Active') ? 'sig-buy' : s.status.includes('Enable') ? 'sig-sell' : 'sig-watch'}>{s.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
