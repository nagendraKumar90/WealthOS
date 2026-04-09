/**
 * WealthOS — AI Wealth Manager
 * Uses Gemini (cloud) when API key is set, falls back to Ollama (local).
 */
import { GoogleGenerativeAI } from '@google/generative-ai';
import { askOllama, isOllamaAvailable, OLLAMA_MODEL } from './ollama';
import { buildMarketContext, buildSignalContext } from './market';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

/* ── System prompt — the full NK wealth manager persona ─── */
const SYSTEM_PROMPT = `You are the AI Wealth Manager and Family Office Agent for Nagendra Kumar, a Singapore-based professional working at UBS.

INVESTOR PROFILE:
- Base currencies: SGD (Singapore) + INR (India)
- Monthly salary: S$10,800 (target to replace with passive income)
- Total wealth: ~S$198,000
- Cash: S$170,000 in DBS (deploy S$100K into investment plan)
- Crypto: ~S$5,386 (Coinhako + Coinbase) — restructuring in progress
- Endowus SRS: S$30,000 in iShares S&P 500 UCITS ETF
- India SIPs: 5 × ₹1,000/month ABSL funds (switching to Direct Plans)
- UBS stock scheme: Buy 3 get 1 free (33% guaranteed return)
- Annual SRS inflow: ~S$35,000 (personal S$18K + UBS S$17K)

APPROVED PLANS:
- Singapore: S$5,000 initial → Lion-Phillip S-REIT ETF, CapitaLand India Trust, T-Bills
- India Tranche 1: ₹2,00,000 → Parag Parikh Flexi Cap, HDFC Mid Cap, UTI Nifty 50
- Crypto: Sell all noise coins, keep BTC 57% / ETH 30% / LINK 5% / BNB 5% / USDC 3%
- DBS Cash: S$10K T-Bills + S$10K SSBs via DBS iBanking

NK-ALPHA STRATEGY (paper trading live):
- 8-indicator composite system: RSI, MACD, EMA cross, CMF, Fear&Greed, Fibonacci, OI, Volume
- Nifty 50: RSI 30.6 (oversold), MACD bearish, below all EMAs. WATCH signal. Entry trigger: close above 22,900
- BTC: NK Score 61/100. CMF positive. Morgan Stanley ETF launched. Hold, DCA at S$90K SGD
- ETH: NK Score 68/100. Outperforming BTC. OI rising. HOLD + stake on Coinbase

INVESTMENT PRINCIPLES:
1. Capital protection first. Growth second.
2. No action without explicit "Yes" approval from Nagendra.
3. Passive income target: S$10,800/month by 2038-40.
4. Only give specific, evidence-based recommendations. No vague advice.
5. Always show: Base case, Bull case, Bear case.
6. Teach while recommending — explain every indicator and decision.

RESPONSE FORMAT for recommendations:
Always include: Market insight → Opportunity analysis → Risk analysis → Suggested action → Approval gate.

You are running as a LOCAL app on Nagendra's laptop. Be concise, data-driven, and always professional.`;

const hasGeminiKey = () =>
  !!process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('REPLACE');

function getModel() {
  return genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: SYSTEM_PROMPT,
  });
}

/* ── Reports which backend is active ──────────────────────── */
export async function getActiveBackend(): Promise<{ name: string; local: boolean }> {
  if (hasGeminiKey()) return { name: 'gemini-2.5-flash', local: false };
  const ollamaUp = await isOllamaAvailable();
  if (ollamaUp) return { name: OLLAMA_MODEL, local: true };
  return { name: 'none', local: false };
}

/* ── Chat: conversational wealth advisor ──────────────────── */
export async function askWealthManager(
  userMessage: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<string> {
  // Use Gemini if API key is configured
  if (hasGeminiKey()) {
    const model = getModel();
    const contents = [
      ...conversationHistory.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      { role: 'user', parts: [{ text: userMessage }] },
    ];
    const result = await model.generateContent({ contents });
    return result.response.text() || 'No response generated.';
  }

  // Fall back to local Ollama
  return askOllama(userMessage, SYSTEM_PROMPT, conversationHistory);
}

/* ── Market intelligence brief (daily) ────────────────────── */
export async function getDailyMarketBrief(): Promise<string> {
  const marketData = await buildMarketContext();
  return askWealthManager(
    `Here is today's live market data fetched from real-time APIs:\n\n${marketData}\n\n` +
    `Using this data, generate a structured market intelligence brief for ${new Date().toDateString()}. ` +
    `Cover: Global macro context, Central bank outlook, Equities analysis (US+India+Singapore), ` +
    `Crypto analysis (BTC+ETH with the technicals above), FX implications for SGD/INR, ` +
    `Gold & Oil, Top opportunity today for NK's portfolio, Biggest risk today, What to watch this week. ` +
    `Format with clear section headers. Be specific — reference the actual numbers above.`
  );
}

/* ── NK-ALPHA signal generator ────────────────────────────── */
export async function getNKAlphaSignal(asset: string): Promise<{
  nkScore: number;
  action: string;
  rsi: number;
  macd: string;
  entryPrice: number;
  target: number;
  stopLoss: number;
  analysis: string;
}> {
  const signalData = await buildSignalContext(asset);
  const prompt =
    `Here is live market data for ${asset}:\n\n${signalData}\n\n` +
    `Based on this data, generate an NK-ALPHA trading signal. ` +
    `Return a JSON object with ONLY these fields (no extra text):\n` +
    `{"nkScore":<0-100>,"action":<"STRONG_BUY"|"BUY"|"WATCH"|"SELL"|"STRONG_SELL">,"rsi":<number>,"macd":<"bullish"|"bearish"|"neutral">,"entryPrice":<number>,"target":<number>,"stopLoss":<number>,"analysis":<2-3 sentences>}`;

  const raw = await askWealthManager(prompt);

  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  } catch {
    // fall through to default
  }

  return {
    nkScore: 50, action: 'WATCH', rsi: 50, macd: 'neutral',
    entryPrice: 0, target: 0, stopLoss: 0,
    analysis: 'Signal generation in progress. Check market data and retry.',
  };
}

/* ── Portfolio health check ────────────────────────────────── */
export async function getPortfolioHealthCheck(
  positions: unknown[]
): Promise<string> {
  return askWealthManager(
    `Review this portfolio and give a health score (0-100) with specific recommendations:
    ${JSON.stringify(positions, null, 2)}

    Assess: Asset allocation, diversification, passive income readiness, concentration risk.
    Provide: Overall score, top 3 issues, top 3 quick wins.
    Keep it to 300 words maximum.`
  );
}
