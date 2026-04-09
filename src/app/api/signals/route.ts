// src/app/api/signals/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getNKAlphaSignal } from '@/lib/claude';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const { asset } = await req.json();
  if (!asset) return NextResponse.json({ error: 'Asset required' }, { status: 400 });

  const { getActiveBackend } = await import('@/lib/claude');
  const backend = await getActiveBackend();
  if (backend.name === 'none') {
    return NextResponse.json({
      signal: null,
      error: 'No AI backend available. Add GEMINI_API_KEY or start Ollama.',
    });
  }

  try {
    const signal = await getNKAlphaSignal(asset);
    return NextResponse.json({ signal });
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
