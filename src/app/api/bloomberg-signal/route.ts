import { NextRequest, NextResponse } from 'next/server';
import {
  fetchYahooOHLCV, calculateRSI, calculateMACD, calculateCMF,
  isAboveEMA, getCryptoPrices, getFearGreedIndex,
} from '@/lib/market';
import { BLOOMBERG_ASSETS } from '@/lib/bloomberg-assets';

export const dynamic = 'force-dynamic';

function computeScore(rsi: number, macd: string, a50: boolean, a200: boolean, cmf: number): number {
  let s = 0;
  if (rsi < 30) s += 20; else if (rsi < 40) s += 15; else if (rsi < 50) s += 10; else if (rsi > 70) s += 2;
  if (macd === 'bullish') s += 25;
  if (a50)  s += 15;
  if (a200) s += 15;
  if (cmf > 0.1) s += 25; else if (cmf > 0) s += 15;
  return Math.min(100, Math.max(0, s));
}

function scoreToAction(score: number): string {
  if (score >= 75) return 'STRONG BUY';
  if (score >= 58) return 'BUY';
  if (score >= 42) return 'NEUTRAL';
  if (score >= 25) return 'SELL';
  return 'STRONG SELL';
}

export async function GET(req: NextRequest) {
  const asset = (req.nextUrl.searchParams.get('asset') ?? 'BTC').toUpperCase();
  const config = BLOOMBERG_ASSETS[asset];
  if (!config) return NextResponse.json({ error: `Unknown asset: ${asset}` }, { status: 400 });

  const isCrypto = config.type === 'Crypto';
  const [ohlcv, cryptoPrices, fearGreed] = await Promise.all([
    fetchYahooOHLCV(config.ticker, '6mo'),
    isCrypto ? getCryptoPrices() : Promise.resolve({}),
    isCrypto ? getFearGreedIndex() : Promise.resolve(null),
  ]);

  if (!ohlcv || ohlcv.closes.length < 27) {
    return NextResponse.json({ error: 'Insufficient historical data' }, { status: 503 });
  }

  const { closes, highs, lows, volumes } = ohlcv;
  const rsi   = calculateRSI(closes);
  const macd  = calculateMACD(closes);
  const cmf   = calculateCMF(highs, lows, closes, volumes);
  const a50   = isAboveEMA(closes, 50);
  const a200  = isAboveEMA(closes, Math.min(200, closes.length - 1));
  const score = computeScore(rsi, macd, a50, a200, cmf);

  // 52-week high/low from available data
  const high52 = Math.max(...highs);
  const low52  = Math.min(...lows);
  const pctFrom52High = ((ohlcv.price - high52) / high52 * 100).toFixed(1);

  const sgdPrice = isCrypto ? (cryptoPrices as Record<string, { sgd: number }>)[asset]?.sgd : undefined;

  return NextResponse.json({
    asset,
    name: config.name,
    type: config.type,
    currency: config.currency,
    price: ohlcv.price,
    pricesgd: sgdPrice ?? null,
    change24h: ohlcv.change24h,
    high52w: high52,
    low52w: low52,
    pctFrom52High: parseFloat(pctFrom52High),
    indicators: { rsi, macd, cmf, above50ema: a50, above200ema: a200 },
    signal: { score, action: scoreToAction(score) },
    fearGreed: fearGreed ?? null,
    updatedAt: new Date().toISOString(),
  });
}
