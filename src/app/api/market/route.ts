// src/app/api/market/route.ts
import { NextResponse } from 'next/server';
import { getCryptoPrices, getFearGreedIndex } from '@/lib/market';
import { getTotalPassiveIncomeByMonth } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [crypto, fearGreed] = await Promise.all([
    getCryptoPrices(),
    getFearGreedIndex(),
  ]);

  let incomeHistory: unknown[] = [];
  try {
    incomeHistory = getTotalPassiveIncomeByMonth();
  } catch {
    // DB not initialised yet
  }

  return NextResponse.json({
    crypto,
    fearGreed,
    incomeHistory,
    timestamp: new Date().toISOString(),
  });
}
