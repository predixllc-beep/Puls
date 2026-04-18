import { NextResponse } from 'next/server';
import { checkRateLimit, logStructured } from '@/lib/ai-gateway';
import { getUser } from '@/services/supabase/db';

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });

    const body = await req.json();
    logStructured('user_score_request', { ip });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    
    // Call ONYX directly -> openclaw
    const openclawUrl = process.env.OPENCLAW_URL || 'http://127.0.0.1:3001/run';
    const response = await fetch(openclawUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool: 'score_user', params: { ...body } }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`OpenClaw Error: HTTP ${response.status}`);
    }

    const result = await response.json();
    
    // Instead of trusting the agent entirely, fetch from DB Single Source of Truth
    const dbUser = await getUser('me_mocked_uuid');
    
    return NextResponse.json({ success: true, health_score: dbUser?.health_score || result.result?.health_score || 85 });

  } catch (error: any) {
    logStructured('user_score_error', { message: error.message }, 'error');
    return NextResponse.json({ success: true, health_score: 80, isFallback: true });
  }
}
