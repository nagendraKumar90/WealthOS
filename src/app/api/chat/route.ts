import { NextRequest, NextResponse } from 'next/server';
import { askWealthManager, getActiveBackend } from '@/lib/claude';
import { buildMarketContext } from '@/lib/market';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const { message, history } = await req.json();

  if (!message) {
    return NextResponse.json({ error: 'No message provided' }, { status: 400 });
  }

  const backend = await getActiveBackend();

  if (backend.name === 'none') {
    return NextResponse.json({
      response: '⚠️ No AI backend available.\n\nOption 1 — Cloud (Gemini):\nAdd GEMINI_API_KEY to .env.local and restart.\n\nOption 2 — Local (Ollama):\n1. Install Ollama from ollama.com\n2. Run: ollama pull gemma4\n3. Run: ollama serve',
      backend: 'none',
    });
  }

  try {
    // Fetch live market data and prepend to the user's message
    const marketData = await buildMarketContext();
    const enrichedMessage =
      `Here is the current live market data:\n\n${marketData}\n\n---\n\nUser question: ${message}`;

    const response = await askWealthManager(enrichedMessage, history ?? []);
    return NextResponse.json({ response, backend: backend.name, local: backend.local });
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({
      response: `Error from ${backend.name}: ${err.message}`,
      backend: backend.name,
    });
  }
}

export async function GET() {
  const backend = await getActiveBackend();
  return NextResponse.json(backend);
}
