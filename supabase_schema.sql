-- Tabela de perfis de usuários (extendida do auth)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  is_premium BOOLEAN DEFAULT false,
  interests TEXT[], -- interesses do usuário para ancoragem de conhecimento
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  
  CONSTRAINT username_length CHECK (char_length(username) >= 3)
);

-- Tabela de missõesdiárias/semanais
CREATE TABLE public.missions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  xp_reward INTEGER DEFAULT 10,
  status TEXT DEFAULT 'pending', -- pending, in_progress, completed, failed
  mission_type TEXT NOT NULL, -- daily, weekly, study, challenge
  subject TEXT,
  due_date TIMESTAMP WITH TIME ZONE,
  priority INTEGER DEFAULT 1, -- 1-5, 5 é mais prioritário
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Tabela de logs de estudo
CREATE TABLE public.study_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  subject TEXT NOT NULL,
  topic TEXT,
  duration_minutes INTEGER NOT NULL,
  focus_score INTEGER, -- 1-10, auto-calculado baseado em padrões de uso
  mood_before TEXT, -- excited, neutral, tired, anxious
  mood_after TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Tabela de conversas com o tutor IA
CREATE TABLE public.tutor_conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  messages JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE public.learning_memories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  subject TEXT NOT NULL,
  topic TEXT NOT NULL,
  mission_title TEXT,
  raw_explanation TEXT,
  simplified_summary TEXT,
  knowledge_gaps TEXT[] DEFAULT ARRAY[]::TEXT[],
  related_topics TEXT[] DEFAULT ARRAY[]::TEXT[],
  practice_prompts TEXT[] DEFAULT ARRAY[]::TEXT[],
  mastery_score INTEGER DEFAULT 5,
  review_count INTEGER DEFAULT 0,
  last_studied_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  next_review_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),

  CONSTRAINT learning_memories_unique_topic UNIQUE (user_id, subject, topic)
);

CREATE TABLE public.knowledge_assets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  summary TEXT,
  extracted_text TEXT,
  detected_topics TEXT[] DEFAULT ARRAY[]::TEXT[],
  generated_questions TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE public.study_groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  focus TEXT,
  collective_mission TEXT,
  description TEXT,
  mode TEXT NOT NULL DEFAULT 'study',
  access_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),

  CONSTRAINT study_groups_mode_check CHECK (mode IN ('study', 'work'))
);

CREATE TABLE public.study_group_members (
  group_id UUID REFERENCES public.study_groups(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  last_seen_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),

  PRIMARY KEY (group_id, user_id),
  CONSTRAINT study_group_members_role_check CHECK (role IN ('owner', 'member'))
);

CREATE TABLE public.study_group_invites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID REFERENCES public.study_groups(id) ON DELETE CASCADE NOT NULL,
  invited_label TEXT NOT NULL,
  invited_by UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),

  CONSTRAINT study_group_invites_status_check CHECK (status IN ('pending', 'accepted'))
);

-- Enable RLS em todas as tabelas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutor_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_group_invites ENABLE ROW LEVEL SECURITY;

-- Policies para profiles
CREATE POLICY "Profiles são visíveis apenas para o próprio usuário."
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Usuários podem inserir seu próprio perfil."
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Usuários podem atualizar seu próprio perfil."
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Policies para missions
CREATE POLICY "Missões são visíveis apenas para o próprio usuário."
  ON public.missions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem inserir suas próprias missões."
  ON public.missions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas próprias missões."
  ON public.missions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar suas próprias missões."
  ON public.missions FOR DELETE
  USING (auth.uid() = user_id);

-- Policies para study_logs
CREATE POLICY "Study logs são visíveis apenas para o próprio usuário."
  ON public.study_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem inserir seus próprios study logs."
  ON public.study_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seus próprios study logs."
  ON public.study_logs FOR UPDATE
  USING (auth.uid() = user_id);

-- Policies para tutor_conversations
CREATE POLICY "Conversas do tutor são visíveis apenas para o próprio usuário."
  ON public.tutor_conversations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem inserir suas próprias conversas."
  ON public.tutor_conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas próprias conversas."
  ON public.tutor_conversations FOR UPDATE
  USING (auth.uid() = user_id);

-- Function para criar perfil automaticamente no signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para criar perfil
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Index para melhor performance
CREATE INDEX idx_missions_user_id ON public.missions(user_id);
CREATE INDEX idx_missions_status ON public.missions(status);
CREATE INDEX idx_study_logs_user_id ON public.study_logs(user_id);
CREATE INDEX idx_tutor_conversations_user_id ON public.tutor_conversations(user_id);
CREATE POLICY "Learning memories sao visiveis apenas para o proprio usuario."
  ON public.learning_memories FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuarios podem inserir suas proprias learning memories."
  ON public.learning_memories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuarios podem atualizar suas proprias learning memories."
  ON public.learning_memories FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Usuarios podem deletar suas proprias learning memories."
  ON public.learning_memories FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Knowledge assets sao visiveis apenas para o proprio usuario."
  ON public.knowledge_assets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuarios podem inserir seus proprios knowledge assets."
  ON public.knowledge_assets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuarios podem atualizar seus proprios knowledge assets."
  ON public.knowledge_assets FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Usuarios podem deletar seus proprios knowledge assets."
  ON public.knowledge_assets FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Study groups sao visiveis para usuarios autenticados."
  ON public.study_groups FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Usuarios autenticados podem criar study groups."
  ON public.study_groups FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Somente o owner pode atualizar study groups."
  ON public.study_groups FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Somente o owner pode deletar study groups."
  ON public.study_groups FOR DELETE
  USING (auth.uid() = owner_id);

CREATE POLICY "Study group members sao visiveis para usuarios autenticados."
  ON public.study_group_members FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Usuarios autenticados podem inserir members em study groups."
  ON public.study_group_members FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Usuarios autenticados podem atualizar a propria presenca em study groups."
  ON public.study_group_members FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Study group invites sao visiveis para usuarios autenticados."
  ON public.study_group_invites FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Usuarios autenticados podem inserir invites em study groups."
  ON public.study_group_invites FOR INSERT
  WITH CHECK (auth.uid() = invited_by);

CREATE POLICY "Somente quem convidou pode atualizar invites."
  ON public.study_group_invites FOR UPDATE
  USING (auth.uid() = invited_by);

CREATE POLICY "Somente quem convidou pode deletar invites."
  ON public.study_group_invites FOR DELETE
  USING (auth.uid() = invited_by);

CREATE INDEX idx_learning_memories_user_id ON public.learning_memories(user_id);
CREATE INDEX idx_learning_memories_next_review ON public.learning_memories(user_id, next_review_at);
CREATE INDEX idx_knowledge_assets_user_id ON public.knowledge_assets(user_id);
CREATE INDEX idx_knowledge_assets_created_at ON public.knowledge_assets(user_id, created_at DESC);
CREATE INDEX idx_study_groups_owner_id ON public.study_groups(owner_id);
CREATE INDEX idx_study_groups_access_code ON public.study_groups(access_code);
CREATE INDEX idx_study_group_members_user_id ON public.study_group_members(user_id);
CREATE INDEX idx_study_group_members_presence ON public.study_group_members(group_id, last_seen_at DESC);
CREATE INDEX idx_study_group_invites_group_id ON public.study_group_invites(group_id);
