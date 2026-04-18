import { NextResponse } from 'next/server';
import { logAgentAction } from '@/services/supabase/db';

// Internal route for unauthenticated docker agents to push activity logs
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { agent_name, action, input, output } = body;
    
    if(!agent_name || !action) return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });

    await logAgentAction({ agent_name, action, input, output });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
