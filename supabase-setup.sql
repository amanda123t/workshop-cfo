-- ============================================
-- WORKSHOP CFO — SQL para Supabase
-- Cole tudo isso no SQL Editor do Supabase
-- e clique em Run
-- ============================================

-- 1. Tabela de sessão (controla qual slide está ativo)
create table if not exists session (
  id int primary key default 1,
  slide_index int default 0,
  is_revealed bool default false,
  updated_at timestamptz default now()
);

-- 2. Tabela de votos
create table if not exists votes (
  id uuid primary key default gen_random_uuid(),
  slide_index int not null,
  option_index int not null,
  created_at timestamptz default now()
);

-- 3. Tabela de palavras
create table if not exists words (
  id uuid primary key default gen_random_uuid(),
  slide_index int not null,
  word text not null,
  created_at timestamptz default now()
);

-- 4. Inserir linha inicial da sessão
insert into session (id, slide_index, is_revealed)
values (1, 0, false)
on conflict (id) do nothing;

-- 5. Habilitar RLS (segurança)
alter table session enable row level security;
alter table votes enable row level security;
alter table words enable row level security;

-- 6. Políticas — permitir tudo sem login (workshop público)
create policy "allow_all_session" on session for all using (true) with check (true);
create policy "allow_all_votes" on votes for all using (true) with check (true);
create policy "allow_all_words" on words for all using (true) with check (true);

-- ============================================
-- DEPOIS DE RODAR ESTE SQL:
-- Vá em Database → Replication
-- Habilite as tabelas: session, votes, words
-- ============================================
