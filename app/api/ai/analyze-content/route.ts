import { NextResponse } from 'next/server';
import { checkRateLimit, getFromCache, setToCache, logStructured } from '@/lib/ai-gateway';
import { logAIDecision, insertContent, createUser } from '@/services/supabase/db';

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!checkRateLimit(ip, 15)) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    const body = await req.json();
    const cacheKey = `analyze_${body.content}`;
    const cachedItem = getFromCache(cacheKey);

    if (cachedItem) {
      logStructured('cache_hit', { variant: 'analyze-content', ip });
      return NextResponse.json({ success: true, ai_result: cachedItem });
    }

    logStructured('analyze_request', { ip, contextLength: body.content?.length });

    // Call ONYX Server (port 3003) with Timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    
    const onyxUrl = process.env.ONYX_URL || 'http://127.0.0.1:3003';
    const response = await fetch(onyxUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: body.content, type: 'analyze' }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`ONYX HTTP Error: ${response.status}`);
    }

    const result = await response.json();
    setToCache(cacheKey, result); // Cache exact outcome
    logStructured('analyze_success', { durationMs: 'resolved' });

    // SINGLE SOURCE OF TRUTH: Log content and score into Supabase
    try {
      // Mock user context mapping for PoC
      await createUser({ id: 'me_mocked_uuid', email: 'me@pulsesocial.com', username: 'Me' });
      await insertContent({ user_id: 'me_mocked_uuid', type: 'text', caption: body.content });
      if (result.user_health_score) await logAIDecision({ user_id: 'me_mocked_uuid', system: 'ONYX', decision_type: 'health_score', score: result.user_health_score, metadata: {} });
      if (result.fraud_risk_score) await logAIDecision({ user_id: 'me_mocked_uuid', system: 'ONYX', decision_type: 'risk_score', score: result.fraud_risk_score, metadata: {} });
    } catch(dbErr) {
       logStructured('analyze_db_sync_error', { err: dbErr });
    }

    return NextResponse.json({ success: true, ai_result: result });

  } catch (error: any) {
    logStructured('analyze_error', { message: error.message }, 'error');
    // Minimal viable reconstruction fallback
    return NextResponse.json({ 
      success: true, 
      ai_result: { 
        content_score: 55, 
        user_health_score: 90, 
        fraud_risk_score: 5,
        isFallback: true
      } 
    });
  }
}
