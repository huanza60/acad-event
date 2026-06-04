CREATE TABLE IF NOT EXISTS oradores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evento_id UUID REFERENCES eventos(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  titulo TEXT,
  bio TEXT,
  email TEXT,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_oradores_evento_id ON oradores(evento_id);
