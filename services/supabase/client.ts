import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mock.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'mock-anon-key';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'mock-service-key';

const isMock = supabaseUrl.includes('mock.supabase.co');

// Frontend Client (Anon Key)
export const supabaseClient = createClient(supabaseUrl, supabaseAnonKey);

// Backend Admin Client (Service Role Key) - NEVER USE ON FRONTEND
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export function isSupabaseMocked() {
  return isMock;
}
