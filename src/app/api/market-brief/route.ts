import { NextResponse } from 'next/server';
import { getDailyMarketBrief } from '@/lib/claude';
import { getActiveBackend } from '@/lib/claude';

export const dynamic = 'force-dynamic';

export async function POST() {
  const backend = await getActiveBackend();

  if (backend.name === 'none') {
    return NextResponse.json({
      brief: '## No AI backend available\n\nOption 1 — Cloud: Add GEMINI_API_KEY to .env.local\n\nOption 2 — Local: Install Ollama (ollama.com), run `ollama pull gemma4` then `ollama serve`',
    });
  }

  try {
    const brief = await getDailyMarketBrief();
    return NextResponse.json({ brief, backend: backend.name, local: backend.local });
  } catch (e: unknown) {
    return NextResponse.json({ brief: `Error: ${(e as Error).message}` });
  }
}
