-- TABLE: users
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE,
  username TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  trust_score FLOAT DEFAULT 0,
  health_score FLOAT DEFAULT 100,
  risk_score FLOAT DEFAULT 0
);

-- TABLE: content
CREATE TABLE IF NOT EXISTS public.content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id),
  type TEXT,
  data_url TEXT,
  caption TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  virality_score FLOAT DEFAULT 0,
  ai_score FLOAT DEFAULT 0
);

-- TABLE: ai_decisions
CREATE TABLE IF NOT EXISTS public.ai_decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id),
  content_id UUID REFERENCES public.content(id) NULL,
  system TEXT,
  decision_type TEXT,
  score FLOAT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- TABLE: fraud_events
CREATE TABLE IF NOT EXISTS public.fraud_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id),
  severity FLOAT,
  reason TEXT,
  source_system TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- TABLE: agent_logs
CREATE TABLE IF NOT EXISTS public.agent_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_name TEXT,
  action TEXT,
  input JSONB,
  output JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_users_trust ON public.users(trust_score);
CREATE INDEX IF NOT EXISTS idx_users_health ON public.users(health_score);
CREATE INDEX IF NOT EXISTS idx_content_virality ON public.content(virality_score);
CREATE INDEX IF NOT EXISTS idx_aidecisions_created ON public.ai_decisions(created_at);

-- ROW LEVEL SECURITY (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fraud_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_logs ENABLE ROW LEVEL SECURITY;

-- users rules
CREATE POLICY "Users can read own data" ON public.users FOR SELECT USING (id = auth.uid());
-- System uses service_role key to bypass RLS, so no explicit policy needed for system writes

-- content rules
CREATE POLICY "Public read for content" ON public.content FOR SELECT USING (true);
CREATE POLICY "Owner write only" ON public.content FOR INSERT WITH CHECK (user_id = auth.uid());

-- Realtime Publication
ALTER PUBLICATION supabase_realtime ADD TABLE ai_decisions;
ALTER PUBLICATION supabase_realtime ADD TABLE fraud_events;
ALTER PUBLICATION supabase_realtime ADD TABLE content;
ALTER PUBLICATION supabase_realtime ADD TABLE agent_logs;

