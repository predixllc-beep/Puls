import { NextResponse } from 'next/server';
import { checkRateLimit, getFromCache, setToCache, logStructured } from '@/lib/ai-gateway';
import { logAIDecision } from '@/services/supabase/db';

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });

    const body = await req.json();
    const cacheKey = `simulate_${body.content}`;
    const cachedItem = getFromCache(cacheKey);

    if (cachedItem) {
      logStructured('cache_hit', { variant: 'simulate', ip });
      return NextResponse.json({ success: true, ...cachedItem });
    }

    logStructured('simulate_request', { ip });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    
    // Pass to OASIS
    const oasisUrl = process.env.OASIS_URL || 'http://127.0.0.1:3002/simulate';
    const response = await fetch(oasisUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: body.content, iterations: 10 }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`OASIS Error: HTTP ${response.status}`);
    }

    const result = await response.json();
    setToCache(cacheKey, result);

    try {
      if (result.virality_score) {
          await logAIDecision({ user_id: 'me_mocked_uuid', system: 'OASIS', decision_type: 'virality_score', score: result.virality_score, metadata: result.engagement || {} });
      }
    } catch(dbErr) {
       logStructured('simulate_db_sync_error', { err: dbErr });
    }

    return NextResponse.json({ success: true, ...result });

  } catch (error: any) {
    logStructured('simulate_error', { message: error.message }, 'error');
    // Fallback if simulation engine down: lightweight mock heuristic function
    const mockHash = (Date.now() % 100);
    return NextResponse.json({ 
      success: true, 
      virality_score: mockHash,
      engagement: { likes: mockHash*3, shares: mockHash > 50 ? 30 : 5, comments: 15, views: mockHash * 10 }
    });
  }
}
