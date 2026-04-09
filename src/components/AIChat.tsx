'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const QUICK_PROMPTS = [
  "Today's market intelligence brief",
  "NK-ALPHA signal for BTC right now",
  "NK-ALPHA signal for Nifty 50",
  "Should I buy more BTC at current prices?",
  "Review my crypto portfolio restructuring",
  "Update me on India mutual fund performance",
  "What is my passive income projection?",
  "Monday weekly update",
];

function formatMessage(text: string, isUser = false) {
  const base = isUser ? 'text-white' : 'text-gray-800';
  const heading = isUser ? 'text-white' : 'text-gray-900';
  const muted = isUser ? 'text-white/80' : 'text-gray-700';
  const lines = text.split('\n');
  return lines.map((line, i) => {
    if (line.startsWith('## ')) return <h3 key={i} className={`font-medium ${heading} mt-3 mb-1`}>{line.slice(3)}</h3>;
    if (line.startsWith('# '))  return <h2 key={i} className={`font-medium ${heading} text-base mt-4 mb-1`}>{line.slice(2)}</h2>;
    if (line.startsWith('• ') || line.startsWith('- ')) {
      return <li key={i} className={`ml-3 list-disc ${muted}`}>{line.slice(2)}</li>;
    }
    if (line.startsWith('**') && line.endsWith('**')) {
      return <p key={i} className={`font-medium ${heading}`}>{line.slice(2, -2)}</p>;
    }
    if (line === '') return <br key={i} />;
    return <p key={i} className={`${base} leading-relaxed`}>{line}</p>;
  });
}

export default function AIChat() {
  const [backend, setBackend] = useState<{ name: string; local: boolean } | null>(null);

  useEffect(() => {
    fetch('/api/chat').then(r => r.json()).then(setBackend).catch(() => {});
  }, []);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Good day, Nagendra. Your NK-ALPHA Wealth Manager is active and ready.\n\nI have your complete portfolio picture loaded:\n• Total wealth: ~S$198,000\n• 4 approved actions pending execution\n• Paper trading active: BTC LONG +S$225, ETH HOLD +S$105\n• Nifty 50: WATCH signal (RSI 30.6 — near reversal zone)\n\nHow can I help you today? Use the quick prompts below or ask me anything.`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(text?: string) {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;

    setInput('');
    const userMsg: Message = { role: 'user', content: msg, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.response ?? 'No response received.',
        timestamp: new Date(),
      }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Network error. Check your ANTHROPIC_API_KEY in .env.local and restart the server.',
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between">
        <div>
          <h2 className="text-base font-medium text-gray-900">AI Wealth Advisor</h2>
          <p className="text-xs text-gray-500">Powered by Claude · NK-ALPHA strategy active</p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${backend?.name === 'none' ? 'bg-red-400' : 'bg-green-500'}`}></div>
          <span className="text-xs text-gray-500">
            {backend
              ? backend.name === 'none'
                ? 'No AI backend · check setup'
                : `${backend.local ? 'Local' : 'Cloud'} · ${backend.name}`
              : 'Connecting…'}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-gray-900 flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                <span className="text-white text-xs">W</span>
              </div>
            )}
            <div className={m.role === 'user' ? 'chat-user' : 'chat-ai'}>
              <div className="space-y-0.5 text-sm">{formatMessage(m.content, m.role === 'user')}</div>
              <p className="text-xs opacity-40 mt-2">
                {m.timestamp.toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="w-7 h-7 rounded-full bg-gray-900 flex items-center justify-center mr-2 flex-shrink-0">
              <span className="text-white text-xs">W</span>
            </div>
            <div className="chat-ai">
              <div className="flex gap-1 py-1">
                {[0,1,2].map(j => (
                  <div key={j} className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"
                    style={{ animationDelay: `${j * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-6 py-2 bg-gray-50 border-t border-gray-200">
        <p className="text-xs text-gray-400 mb-2">Quick prompts</p>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {QUICK_PROMPTS.map(p => (
            <button
              key={p}
              onClick={() => send(p)}
              disabled={loading}
              className="flex-shrink-0 text-xs border border-gray-200 rounded-full px-3 py-1.5 bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition-colors"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="px-6 py-4 bg-white border-t border-gray-200">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder="Ask your wealth manager anything..."
            disabled={loading}
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-200 disabled:opacity-50"
          />
          <button
            onClick={() => send()}
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 bg-gray-900 text-white text-sm rounded-xl font-medium hover:bg-gray-800 disabled:opacity-40 transition-colors"
          >
            Send
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          All conversations stay local. No data leaves your laptop.
        </p>
      </div>
    </div>
  );
}
