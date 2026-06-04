CREATE TABLE IF NOT EXISTS recuperacoes_palavra_passe (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  utilizador_id UUID REFERENCES utilizadores(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expira_em TIMESTAMP NOT NULL,
  usado_em TIMESTAMP,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recuperacoes_token_hash ON recuperacoes_palavra_passe(token_hash);
CREATE INDEX IF NOT EXISTS idx_recuperacoes_utilizador_id ON recuperacoes_palavra_passe(utilizador_id);
