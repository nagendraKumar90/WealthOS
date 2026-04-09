'use client';
// MarketBrief.tsx
import { useState } from 'react';

export default function MarketBrief() {
  const [brief, setBrief] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastFetched, setLastFetched] = useState<string | null>(null);

  async function fetchBrief() {
    setLoading(true);
    try {
      const res = await fetch('/api/market-brief', { method: 'POST' });
      const data = await res.json();
      setBrief(data.brief ?? 'No brief generated.');
      setLastFetched(new Date().toLocaleTimeString('en-SG'));
    } catch {
      setBrief('Error fetching brief. Check ANTHROPIC_API_KEY in .env.local.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-medium text-gray-900">Daily market brief</h2>
          <p className="text-sm text-gray-500">AI-generated intelligence · Powered by Claude + live web search</p>
        </div>
        <div className="flex items-center gap-3">
          {lastFetched && <span className="text-xs text-gray-400">Last updated: {lastFetched}</span>}
          <button onClick={fetchBrief} disabled={loading}
            className="px-4 py-2 bg-gray-900 text-white text-sm rounded-lg font-medium hover:bg-gray-800 disabled:opacity-40">
            {loading ? 'Generating brief…' : 'Get today\'s brief →'}
          </button>
        </div>
      </div>

      {!brief && !loading && (
        <div className="wos-card text-center py-12">
          <p className="text-gray-500 mb-4">Click the button above to generate today's market intelligence brief.</p>
          <p className="text-xs text-gray-400">Uses Claude AI + live web search. Covers: Global macro, Crypto, India, Singapore, FX, Gold, Oil.</p>
        </div>
      )}

      {loading && (
        <div className="wos-card text-center py-12">
          <div className="flex justify-center gap-1 mb-3">
            {[0,1,2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay:`${i*0.15}s` }} />
            ))}
          </div>
          <p className="text-gray-500">Searching markets and generating your brief…</p>
        </div>
      )}

      {brief && (
        <div className="wos-card">
          <div className="prose prose-sm max-w-none">
            {brief.split('\n').map((line, i) => {
              if (line.startsWith('## ')) return <h3 key={i} className="font-medium text-gray-900 text-base mt-4 mb-2 border-b border-gray-100 pb-1">{line.slice(3)}</h3>;
              if (line.startsWith('# '))  return <h2 key={i} className="font-medium text-gray-900 text-lg mt-5 mb-2">{line.slice(2)}</h2>;
              if (line.startsWith('• ') || line.startsWith('- ')) return <p key={i} className="text-sm text-gray-700 pl-3 my-0.5">· {line.slice(2)}</p>;
              if (line === '') return <div key={i} className="h-2" />;
              return <p key={i} className="text-sm text-gray-700 my-1 leading-relaxed">{line}</p>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
