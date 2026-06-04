CREATE TABLE IF NOT EXISTS sessoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evento_id UUID REFERENCES eventos(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  descricao TEXT,
  inicio TIMESTAMP NOT NULL,
  fim TIMESTAMP NOT NULL,
  sala TEXT,
  orador_nome TEXT,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessoes_evento_id ON sessoes(evento_id);
CREATE INDEX IF NOT EXISTS idx_sessoes_inicio ON sessoes(inicio);
