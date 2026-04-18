import { supabaseAdmin, isSupabaseMocked } from './client';
import { logStructured } from '@/lib/ai-gateway';

// In-memory fallback if Supabase is not configured yet
const mockDB = {
  users: new Map(),
  content: new Map(),
  aiDecisions: new Map(),
  fraudEvents: new Map(),
  agentLogs: new Map()
};

export async function createUser(data: { id: string; email: string; username: string }) {
  if (isSupabaseMocked()) {
    if (!mockDB.users.has(data.id)) {
      mockDB.users.set(data.id, { ...data, created_at: new Date(), trust_score: 0, health_score: 100, risk_score: 0 });
    }
    return mockDB.users.get(data.id);
  }
  
  // upsert for idempotency
  const { data: user, error } = await supabaseAdmin.from('users').upsert(data).select().single();
  if (error) logStructured('db_error', { action: 'createUser', error });
  return user;
}

export async function getUser(userId: string) {
  if (isSupabaseMocked()) return mockDB.users.get(userId) || null;
  const { data, error } = await supabaseAdmin.from('users').select('*').eq('id', userId).single();
  if (error) logStructured('db_error', { action: 'getUser', error });
  return data;
}

export async function updateUserScores(userId: string, scores: { trust_score?: number, health_score?: number, risk_score?: number }) {
  if (isSupabaseMocked()) {
    const user = mockDB.users.get(userId);
    if (user) {
      Object.assign(user, scores);
      mockDB.users.set(userId, user);
      return user;
    }
    return null;
  }
  const { data: user, error } = await supabaseAdmin.from('users').update(scores).eq('id', userId).select().single();
  if (error) logStructured('db_error', { action: 'updateUserScores', error });
  return user;
}

export async function insertContent(data: { user_id: string; type: string; data_url?: string; caption: string }) {
  if (isSupabaseMocked()) {
    const id = Date.now().toString();
    const item = { id, ...data, created_at: new Date(), virality_score: 0, ai_score: 0 };
    mockDB.content.set(id, item);
    return item;
  }
  const { data: content, error } = await supabaseAdmin.from('content').insert(data).select().single();
  if (error) logStructured('db_error', { action: 'insertContent', error });
  return content;
}

export async function logAIDecision(data: { user_id: string; content_id?: string; system: string; decision_type: string; score: number; metadata: any }) {
  if (isSupabaseMocked()) {
    const id = Date.now().toString();
    mockDB.aiDecisions.set(id, { id, ...data, created_at: new Date() });
    
    // Auto-update user scores
    if (data.decision_type === 'health_score') updateUserScores(data.user_id, { health_score: data.score });
    if (data.decision_type === 'trust_score') updateUserScores(data.user_id, { trust_score: data.score });
    if (data.decision_type === 'risk_score') updateUserScores(data.user_id, { risk_score: data.score });
    
    return { id, ...data };
  }
  
  const { data: decision, error } = await supabaseAdmin.from('ai_decisions').insert(data).select().single();
  if (error) logStructured('db_error', { action: 'logAIDecision', error });
  
  // Keep users table in sync with latest decision values
  if (data.decision_type === 'health_score') updateUserScores(data.user_id, { health_score: data.score });
  if (data.decision_type === 'trust_score') updateUserScores(data.user_id, { trust_score: data.score });
  if (data.decision_type === 'risk_score') updateUserScores(data.user_id, { risk_score: data.score });
  
  return decision;
}

export async function logFraudEvent(data: { user_id: string; reason: string; severity: number; source_system: string }) {
  if (isSupabaseMocked()) {
    const id = Date.now().toString();
    mockDB.fraudEvents.set(id, { id, ...data, created_at: new Date() });
    return { id, ...data };
  }
  const { data: flag, error } = await supabaseAdmin.from('fraud_events').insert(data).select().single();
  if (error) logStructured('db_error', { action: 'logFraudEvent', error });
  return flag;
}

export async function logAgentAction(data: { agent_name: string; action: string; input: any; output: any }) {
  if (isSupabaseMocked()) {
    const id = Date.now().toString();
    mockDB.agentLogs.set(id, { id, ...data, created_at: new Date() });
    return { id, ...data };
  }
  const { data: log, error } = await supabaseAdmin.from('agent_logs').insert(data).select().single();
  if (error) logStructured('db_error', { action: 'logAgentAction', error });
  return log;
}
