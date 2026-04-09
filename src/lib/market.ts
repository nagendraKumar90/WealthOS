/**
 * WealthOS — Market Data Fetcher
 * Pulls live prices from free public APIs.
 * No API key required for basic usage.
 */

const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';

/* ── Crypto prices (SGD) ─────────────────────────────────── */
export async function getCryptoPrices(): Promise<Record<string, {
  sgd: number; usd: number; change24h: number; change7d: number;
}>> {
  try {
    const ids = 'bitcoin,ethereum,chainlink,binancecoin,usd-coin,dogecoin';
    const res = await fetch(
      `${COINGECKO_BASE}/simple/price?ids=${ids}&vs_currencies=sgd,usd&include_24hr_change=true&include_7d_change=true`,
      { next: { revalidate: 60 } }
    );
    const data = await res.json();

    const symbolMap: Record<string, string> = {
      bitcoin: 'BTC', ethereum: 'ETH', chainlink: 'LINK',
      binancecoin: 'BNB', 'usd-coin': 'USDC', dogecoin: 'DOGE',
    };

    const result: Record<string, { sgd: number; usd: number; change24h: number; change7d: number }> = {};
    for (const [id, sym] of Object.entries(symbolMap)) {
      if (data[id]) {
        result[sym] = {
          sgd: data[id].sgd ?? 0,
          usd: data[id].usd ?? 0,
          change24h: data[id].sgd_24h_change ?? 0,
          change7d: data[id].sgd_7d_change ?? 0,
        };
      }
    }
    return result;
  } catch {
    return {};
  }
}

/* ── Fear & Greed Index ─────────────────────────────────── */
export async function getFearGreedIndex(): Promise<{ value: number; label: string }> {
  try {
    const res = await fetch('https://api.alternative.me/fng/?limit=1', {
      next: { revalidate: 3600 },
    });
    const data = await res.json();
    return {
      value: parseInt(data.data[0].value),
      label: data.data[0].value_classification,
    };
  } catch {
    return { value: 50, label: 'Neutral' };
  }
}

/* ── Simple technical indicators ────────────────────────── */
export function calculateRSI(prices: number[], period = 14): number {
  if (prices.length < period + 1) return 50;

  let gains = 0, losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = prices[i] - prices[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;
  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  return Math.round(100 - 100 / (1 + rs));
}

export function calculateEMA(prices: number[], period: number): number {
  if (prices.length === 0) return 0;
  const k = 2 / (period + 1);
  let ema = prices[0];
  for (let i = 1; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
  }
  return Math.round(ema * 100) / 100;
}

/* ── NK-ALPHA composite score ───────────────────────────── */
export function calculateNKScore(params: {
  rsi: number;
  macdBullish: boolean;
  aboveEma50: boolean;
  aboveEma200: boolean;
  cmfPositive: boolean;
  fearGreed: number;
  volumePositive: boolean;
  nearFibSupport: boolean;
}): number {
  let score = 0;

  // RSI: oversold = opportunity (contrarian) — weight 20
  if (params.rsi < 30) score += 18;
  else if (params.rsi < 40) score += 14;
  else if (params.rsi < 50) score += 10;
  else if (params.rsi < 60) score += 8;
  else if (params.rsi > 70) score += 2; // overbought

  // MACD — weight 15
  if (params.macdBullish) score += 15;

  // EMA — weight 20
  if (params.aboveEma50) score += 10;
  if (params.aboveEma200) score += 10;

  // CMF — weight 15
  if (params.cmfPositive) score += 15;

  // Fear & Greed — weight 15 (contrarian)
  if (params.fearGreed < 20) score += 15; // extreme fear = opportunity
  else if (params.fearGreed < 35) score += 10;
  else if (params.fearGreed > 75) score += 2; // extreme greed = caution

  // Volume — weight 10
  if (params.volumePositive) score += 10;

  // Fibonacci — weight 5
  if (params.nearFibSupport) score += 5;

  return Math.min(100, Math.max(0, score));
}

/* ── NK signal label ─────────────────────────────────────── */
export function getNKAction(score: number): string {
  if (score >= 75) return 'STRONG_BUY';
  if (score >= 60) return 'BUY';
  if (score >= 40) return 'WATCH';
  if (score >= 25) return 'SELL';
  return 'STRONG_SELL';
}

/* ── SGD/INR exchange rate ──────────────────────────────── */
export async function getSGDtoINR(): Promise<number> {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=inr,sgd',
      { next: { revalidate: 3600 } }
    );
    const data = await res.json();
    // USDT/INR ÷ USDT/SGD ≈ SGD/INR
    return Math.round((data.tether.inr / data.tether.sgd) * 100) / 100;
  } catch {
    return 62; // fallback approximate rate
  }
}

/* ── Yahoo Finance OHLCV fetcher ────────────────────────── */
export interface OHLCVData {
  price: number;
  change24h: number;
  closes: number[];
  highs: number[];
  lows: number[];
  volumes: number[];
}

export async function fetchYahooOHLCV(symbol: string, range = '6mo'): Promise<OHLCVData | null> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=${range}&includePrePost=false`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    if (!result) return null;

    const quote = result.indicators.quote[0];
    const rawClose = quote.close as (number | null)[];
    const rawHigh  = quote.high  as (number | null)[];
    const rawLow   = quote.low   as (number | null)[];
    const rawVol   = quote.volume as (number | null)[];

    const closes: number[] = [];
    const highs:  number[] = [];
    const lows:   number[] = [];
    const volumes: number[] = [];

    for (let i = 0; i < rawClose.length; i++) {
      if (rawClose[i] != null && rawHigh[i] != null && rawLow[i] != null) {
        closes.push(rawClose[i]!);
        highs.push(rawHigh[i]!);
        lows.push(rawLow[i]!);
        volumes.push(rawVol[i] ?? 0);
      }
    }

    const price = result.meta.regularMarketPrice as number;
    const prevClose = result.meta.chartPreviousClose as number;
    const change24h = prevClose ? ((price - prevClose) / prevClose) * 100 : 0;

    return { price, change24h: Math.round(change24h * 100) / 100, closes, highs, lows, volumes };
  } catch {
    return null;
  }
}

/* ── MACD ───────────────────────────────────────────────── */
function emaArray(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const result: number[] = [values[0]];
  for (let i = 1; i < values.length; i++) {
    result.push(values[i] * k + result[i - 1] * (1 - k));
  }
  return result;
}

export function calculateMACD(closes: number[]): 'bullish' | 'bearish' | 'neutral' {
  if (closes.length < 35) return 'neutral';
  const ema12 = emaArray(closes, 12);
  const ema26 = emaArray(closes, 26);
  const macdLine = ema12.map((v, i) => v - ema26[i]);
  const signalLine = emaArray(macdLine.slice(25), 9);
  const last = signalLine.length - 1;
  if (last < 1) return 'neutral';
  const macdLast = macdLine[macdLine.length - 1];
  const sigLast  = signalLine[last];
  const macdPrev = macdLine[macdLine.length - 2];
  const sigPrev  = signalLine[last - 1];
  if (macdLast > sigLast && macdPrev <= sigPrev) return 'bullish';
  if (macdLast < sigLast && macdPrev >= sigPrev) return 'bearish';
  return macdLast > sigLast ? 'bullish' : 'bearish';
}

/* ── Chaikin Money Flow ─────────────────────────────────── */
export function calculateCMF(
  highs: number[], lows: number[], closes: number[], volumes: number[], period = 20
): number {
  const n = Math.min(closes.length, period);
  let mfvSum = 0, volSum = 0;
  for (let i = closes.length - n; i < closes.length; i++) {
    const range = highs[i] - lows[i];
    if (range === 0) continue;
    const mfm = ((closes[i] - lows[i]) - (highs[i] - closes[i])) / range;
    mfvSum += mfm * volumes[i];
    volSum += volumes[i];
  }
  return volSum === 0 ? 0 : Math.round((mfvSum / volSum) * 100) / 100;
}

/* ── EMA position check ─────────────────────────────────── */
export function isAboveEMA(closes: number[], period: number): boolean {
  if (closes.length < period) return false;
  const k = 2 / (period + 1);
  let ema = closes[0];
  for (let i = 1; i < closes.length; i++) ema = closes[i] * k + ema * (1 - k);
  return closes[closes.length - 1] > ema;
}

/* ── Forex rates (frankfurter.app) ──────────────────────── */
export async function getForexRates(): Promise<{ sgdPerUsd: number; inrPerUsd: number }> {
  try {
    const res = await fetch('https://api.frankfurter.app/latest?from=USD&to=SGD,INR', {
      signal: AbortSignal.timeout(5000),
    });
    const data = await res.json();
    return { sgdPerUsd: data.rates?.SGD ?? 1.34, inrPerUsd: data.rates?.INR ?? 83.0 };
  } catch {
    return { sgdPerUsd: 1.34, inrPerUsd: 83.0 };
  }
}

/* ── Market brief context (for LLM) ─────────────────────── */
export async function buildMarketContext(): Promise<string> {
  const [crypto, fearGreed, forex, sp500, nifty, sti, gold, oil, btcOHLCV, ethOHLCV] =
    await Promise.all([
      getCryptoPrices(),
      getFearGreedIndex(),
      getForexRates(),
      fetchYahooOHLCV('^GSPC', '1mo'),
      fetchYahooOHLCV('^NSEI', '1mo'),
      fetchYahooOHLCV('^STI',  '1mo'),
      fetchYahooOHLCV('GC=F',  '1mo'),
      fetchYahooOHLCV('CL=F',  '1mo'),
      fetchYahooOHLCV('BTC-USD', '6mo'),
      fetchYahooOHLCV('ETH-USD', '6mo'),
    ]);

  const f = (n: number, d = 2) =>
    n.toLocaleString('en-SG', { minimumFractionDigits: d, maximumFractionDigits: d });
  const chg = (n: number) => `${n >= 0 ? '+' : ''}${f(n)}%`;

  const lines: string[] = [
    `=== LIVE MARKET DATA — ${new Date().toUTCString()} ===`,
    '',
    '--- CRYPTO ---',
  ];

  for (const [sym, d] of Object.entries(crypto)) {
    lines.push(`${sym}: S$${f(d.sgd)} / US$${f(d.usd)} | 24h: ${chg(d.change24h)} | 7d: ${chg(d.change7d)}`);
  }
  lines.push(`Fear & Greed: ${fearGreed.value} — ${fearGreed.label}`);

  if (btcOHLCV && btcOHLCV.closes.length >= 27) {
    const { closes, highs, lows, volumes } = btcOHLCV;
    lines.push('', '--- BTC TECHNICALS ---');
    lines.push(`RSI(14): ${calculateRSI(closes)}`);
    lines.push(`MACD: ${calculateMACD(closes)}`);
    lines.push(`CMF(20): ${calculateCMF(highs, lows, closes, volumes)}`);
    lines.push(`EMA: ${isAboveEMA(closes, 50) ? 'Above' : 'Below'} 50-EMA | ${isAboveEMA(closes, Math.min(200, closes.length - 1)) ? 'Above' : 'Below'} 200-EMA`);
  }

  if (ethOHLCV && ethOHLCV.closes.length >= 27) {
    const { closes, highs, lows, volumes } = ethOHLCV;
    lines.push('', '--- ETH TECHNICALS ---');
    lines.push(`RSI(14): ${calculateRSI(closes)} | MACD: ${calculateMACD(closes)} | CMF(20): ${calculateCMF(highs, lows, closes, volumes)}`);
  }

  lines.push('', '--- EQUITIES ---');
  if (sp500) lines.push(`S&P 500: ${f(sp500.price, 0)} | 24h: ${chg(sp500.change24h)}`);
  if (nifty)  lines.push(`Nifty 50: ${f(nifty.price, 0)} | 24h: ${chg(nifty.change24h)}`);
  if (sti)    lines.push(`STI (Singapore): ${f(sti.price, 0)} | 24h: ${chg(sti.change24h)}`);

  lines.push('', '--- COMMODITIES ---');
  if (gold) lines.push(`Gold: US$${f(gold.price)} | 24h: ${chg(gold.change24h)}`);
  if (oil)  lines.push(`Crude Oil (WTI): US$${f(oil.price)} | 24h: ${chg(oil.change24h)}`);

  lines.push('', '--- FOREX ---');
  lines.push(`USD/SGD: ${f(forex.sgdPerUsd, 4)}`);
  lines.push(`USD/INR: ${f(forex.inrPerUsd, 2)}`);

  return lines.join('\n');
}

/* ── NK-ALPHA signal context (for LLM) ──────────────────── */
const SIGNAL_TICKERS: Record<string, string> = {
  BTC: 'BTC-USD', ETH: 'ETH-USD', LINK: 'LINK-USD',
  NIFTY50: '^NSEI', BNB: 'BNB-USD',
};

export async function buildSignalContext(asset: string): Promise<string> {
  const ticker = SIGNAL_TICKERS[asset.toUpperCase()];
  if (!ticker) return `No data source configured for ${asset}`;

  const [ohlcv, prices, fearGreed] = await Promise.all([
    fetchYahooOHLCV(ticker, '6mo'),
    getCryptoPrices(),
    getFearGreedIndex(),
  ]);

  if (!ohlcv || ohlcv.closes.length < 27) {
    return `Insufficient data for ${asset}: only ${ohlcv?.closes.length ?? 0} daily candles available.`;
  }

  const { closes, highs, lows, volumes } = ohlcv;
  const rsi  = calculateRSI(closes);
  const macd = calculateMACD(closes);
  const cmf  = calculateCMF(highs, lows, closes, volumes);
  const a50  = isAboveEMA(closes, 50);
  const a200 = isAboveEMA(closes, Math.min(200, closes.length - 1));

  const last  = closes[closes.length - 1];
  const w7    = closes[closes.length - 6]  ?? closes[0];
  const m1    = closes[closes.length - 22] ?? closes[0];
  const f2    = (n: number) => n.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sgdPrice = prices[asset.toUpperCase()]?.sgd;

  return [
    `=== NK-ALPHA DATA — ${asset.toUpperCase()} — ${new Date().toUTCString()} ===`,
    '',
    '--- PRICE ---',
    `Current: US$${f2(last)}${sgdPrice ? ` / S$${f2(sgdPrice)}` : ''}`,
    `7d change: ${((last - w7) / w7 * 100).toFixed(1)}%`,
    `30d change: ${((last - m1) / m1 * 100).toFixed(1)}%`,
    '',
    '--- INDICATORS ---',
    `RSI(14): ${rsi}${rsi < 30 ? ' — OVERSOLD' : rsi > 70 ? ' — OVERBOUGHT' : ' — Neutral'}`,
    `MACD: ${macd}`,
    `CMF(20): ${cmf > 0 ? 'Positive' : 'Negative'} (${cmf})`,
    `EMA: ${a50 ? 'Above' : 'Below'} 50-EMA | ${a200 ? 'Above' : 'Below'} 200-EMA`,
    `Fear & Greed: ${fearGreed.value} — ${fearGreed.label}`,
    '',
    `Recent closes (last 5): ${closes.slice(-5).map(f2).join(' → ')}`,
  ].join('\n');
}
