-- ============================================
-- Absolute Cinema 4 - Supabase Migration
-- Execute este SQL no SQL Editor do Supabase
-- ============================================

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de itens da biblioteca
CREATE TABLE IF NOT EXISTS library_items (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_email TEXT NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  movie_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  poster_path TEXT,
  vote_average NUMERIC(3,1),
  overview TEXT,
  status TEXT NOT NULL DEFAULT 'plan_to_watch' CHECK (status IN ('watched', 'plan_to_watch')),
  personal_rating INTEGER CHECK (personal_rating >= 1 AND personal_rating <= 5),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_email, movie_id)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_library_items_user_email ON library_items(user_email);
CREATE INDEX IF NOT EXISTS idx_library_items_movie_id ON library_items(movie_id);

-- ============================================
-- Row Level Security (RLS)
-- ============================================

-- Habilitar RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_items ENABLE ROW LEVEL SECURITY;

-- Política: qualquer um pode inserir usuário (registro)
CREATE POLICY "Allow insert users" ON users
FOR INSERT WITH CHECK (true);

-- Política: qualquer um pode ler usuários (necessário para login)
CREATE POLICY "Allow read users" ON users
FOR SELECT USING (true);

-- Política: qualquer um pode atualizar usuário (controlado pelo app)
CREATE POLICY "Allow update users" ON users
FOR UPDATE USING (true);

-- Política: qualquer um pode deletar usuário (controlado pelo app)
CREATE POLICY "Allow delete users" ON users
FOR DELETE USING (true);

-- Política: qualquer um pode ler library_items (filtrado por email no app)
CREATE POLICY "Allow read library_items" ON library_items
FOR SELECT USING (true);

-- Política: qualquer um pode inserir library_items (controlado pelo app)
CREATE POLICY "Allow insert library_items" ON library_items
FOR INSERT WITH CHECK (true);

-- Política: qualquer um pode atualizar library_items (controlado pelo app)
CREATE POLICY "Allow update library_items" ON library_items
FOR UPDATE USING (true);

-- Política: qualquer um pode deletar library_items (controlado pelo app)
CREATE POLICY "Allow delete library_items" ON library_items
FOR DELETE USING (true);

-- Trigger para updated_at automático
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_library_items_updated_at
BEFORE UPDATE ON library_items
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

jUYKp2ETKX5pIwg6