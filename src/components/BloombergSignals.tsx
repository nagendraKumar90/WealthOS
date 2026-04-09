'use client';

import { useState, useEffect, useCallback } from 'react';
import { BLOOMBERG_ASSETS, ASSET_GROUPS } from '@/lib/bloomberg-assets';

interface SignalData {
  asset: string;
  name: string;
  type: string;
  currency: string;
  price: number;
  pricesgd: number | null;
  change24h: number;
  high52w: number;
  low52w: number;
  pctFrom52High: number;
  indicators: {
    rsi: number;
    macd: 'bullish' | 'bearish' | 'neutral';
    cmf: number;
    above50ema: boolean;
    above200ema: boolean;
  };
  signal: { score: number; action: string };
  fearGreed: { value: number; label: string } | null;
  updatedAt: string;
}

const ACTION_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  'STRONG BUY': { bg: 'bg-emerald-500', text: 'text-white',        dot: 'bg-emerald-400' },
  'BUY':        { bg: 'bg-emerald-700', text: 'text-white',        dot: 'bg-emerald-500' },
  'NEUTRAL':    { bg: 'bg-amber-500',   text: 'text-white',        dot: 'bg-amber-400'   },
  'SELL':       { bg: 'bg-red-600',     text: 'text-white',        dot: 'bg-red-400'     },
  'STRONG SELL':{ bg: 'bg-red-800',     text: 'text-white',        dot: 'bg-red-500'     },
};


function fmt(n: number, d = 2) {
  return n.toLocaleString('en-SG', { minimumFractionDigits: d, maximumFractionDigits: d });
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 60 ? '#10b981' : score >= 42 ? '#f59e0b' : '#ef4444';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="text-xs font-mono" style={{ color }}>{score}</span>
    </div>
  );
}

function Pill({ value, label }: { value: boolean | string; label: string }) {
  const positive =
    value === true ||
    value === 'bullish' ||
    (typeof value === 'number' && (value as number) > 0);
  return (
    <div className="flex justify-between items-center py-1 border-b border-gray-700/50 last:border-0">
      <span className="text-xs text-gray-400">{label}</span>
      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
        positive ? 'bg-emerald-900/60 text-emerald-300' : 'bg-red-900/60 text-red-300'
      }`}>
        {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value}
      </span>
    </div>
  );
}

export default function BloombergSignals() {
  const [selected, setSelected] = useState('BTC');
  const [data, setData] = useState<SignalData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSignal = useCallback(async (asset: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/bloomberg-signal?asset=${asset}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setData(json);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSignal(selected); }, [selected, fetchSignal]);

  const actionStyle = data ? (ACTION_COLORS[data.signal.action] ?? ACTION_COLORS['NEUTRAL']) : null;

  return (
    <div className="bg-gray-950 rounded-xl border border-gray-800 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
          <span className="text-xs font-semibold text-orange-400 tracking-widest uppercase">Bloomberg Signals</span>
        </div>
        <div className="flex items-center gap-2">
          {data && !loading && (
            <span className="text-xs text-gray-500">
              {new Date(data.updatedAt).toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button
            onClick={() => fetchSignal(selected)}
            disabled={loading}
            className="text-xs text-gray-400 hover:text-white disabled:opacity-40 transition-colors px-2 py-1 border border-gray-700 rounded"
          >
            {loading ? '...' : '↻'}
          </button>
        </div>
      </div>

      <div className="p-4">
        {/* Asset selector */}
        <div className="mb-4">
          <select
            value={selected}
            onChange={e => setSelected(e.target.value)}
            className="w-full bg-gray-900 text-white border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
          >
            {ASSET_GROUPS.map(group => (
              <optgroup key={group.label} label={group.label}>
                {group.keys.map(key => (
                  <option key={key} value={key}>
                    {BLOOMBERG_ASSETS[key].name} ({key})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-10">
            <div className="flex gap-1">
              {[0,1,2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <p className="text-red-400 text-xs text-center py-6">{error}</p>
        )}

        {/* Data */}
        {data && !loading && (
          <div className="space-y-4">
            {/* Price row */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white font-semibold text-lg font-mono">
                  {data.currency === 'INR' ? '₹' : data.currency === 'SGD' ? 'S$' : 'US$'}{fmt(data.price, data.price > 100 ? 0 : 2)}
                </p>
                {data.pricesgd && (
                  <p className="text-gray-400 text-xs font-mono">S${fmt(data.pricesgd)}</p>
                )}
                <p className={`text-sm font-medium mt-0.5 ${data.change24h >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {data.change24h >= 0 ? '▲' : '▼'} {Math.abs(data.change24h).toFixed(2)}% today
                </p>
              </div>
              {/* Overall signal badge */}
              {actionStyle && (
                <div className={`${actionStyle.bg} rounded-lg px-3 py-2 text-center min-w-[90px]`}>
                  <p className={`text-xs font-bold tracking-wide ${actionStyle.text}`}>{data.signal.action}</p>
                  <p className={`text-xs opacity-80 ${actionStyle.text}`}>score {data.signal.score}/100</p>
                </div>
              )}
            </div>

            {/* NK Score bar */}
            <div>
              <p className="text-xs text-gray-500 mb-1">NK Composite Score</p>
              <ScoreBar score={data.signal.score} />
            </div>

            {/* Indicators */}
            <div className="bg-gray-900 rounded-lg p-3">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Technical Indicators</p>

              <div className="flex justify-between items-center py-1 border-b border-gray-700/50">
                <span className="text-xs text-gray-400">RSI (14-day)</span>
                <span className={`text-xs font-mono font-medium ${
                  data.indicators.rsi < 30 ? 'text-emerald-400' :
                  data.indicators.rsi > 70 ? 'text-red-400' : 'text-amber-400'
                }`}>
                  {data.indicators.rsi}
                  <span className="text-gray-500 ml-1">
                    {data.indicators.rsi < 30 ? '· oversold' : data.indicators.rsi > 70 ? '· overbought' : '· neutral'}
                  </span>
                </span>
              </div>

              <Pill
                label="MACD"
                value={data.indicators.macd === 'bullish' ? true : data.indicators.macd === 'bearish' ? false : 'neutral'}
              />
              <Pill label="CMF (20)" value={data.indicators.cmf > 0} />
              <Pill label="Above 50 EMA" value={data.indicators.above50ema} />
              <Pill label="Above 200 EMA" value={data.indicators.above200ema} />

              {data.fearGreed && (
                <div className="flex justify-between items-center py-1 mt-1 border-t border-gray-700/50">
                  <span className="text-xs text-gray-400">Fear & Greed</span>
                  <span className={`text-xs font-medium ${
                    data.fearGreed.value < 30 ? 'text-emerald-400' :
                    data.fearGreed.value > 70 ? 'text-red-400' : 'text-amber-400'
                  }`}>
                    {data.fearGreed.value} · {data.fearGreed.label}
                  </span>
                </div>
              )}
            </div>

            {/* 52-week range */}
            <div className="bg-gray-900 rounded-lg p-3">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Range (6-month data)</p>
              <div className="flex justify-between text-xs font-mono mb-1.5">
                <span className="text-red-400">{data.currency === 'INR' ? '₹' : 'US$'}{fmt(data.low52w, data.low52w > 100 ? 0 : 2)}</span>
                <span className="text-gray-500">{data.pctFrom52High > 0 ? '+' : ''}{data.pctFrom52High}% from high</span>
                <span className="text-emerald-400">{data.currency === 'INR' ? '₹' : 'US$'}{fmt(data.high52w, data.high52w > 100 ? 0 : 2)}</span>
              </div>
              <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-400 rounded-full"
                  style={{
                    width: `${Math.max(2, Math.min(98, ((data.price - data.low52w) / (data.high52w - data.low52w)) * 100))}%`
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
