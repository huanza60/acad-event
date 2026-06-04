CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS utilizadores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  senha_hash TEXT NOT NULL,
  perfil TEXT NOT NULL CHECK (perfil IN ('estudante', 'administrador')) DEFAULT 'estudante',
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS eventos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo TEXT NOT NULL,
  descricao TEXT NOT NULL,
  categoria TEXT NOT NULL DEFAULT 'seminario',
  local TEXT NOT NULL,
  data_inicio TIMESTAMP NOT NULL,
  data_fim TIMESTAMP NOT NULL,
  capacidade INTEGER NOT NULL CHECK (capacidade > 0),
  criado_por UUID REFERENCES utilizadores(id) ON DELETE SET NULL,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inscricoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  utilizador_id UUID REFERENCES utilizadores(id) ON DELETE CASCADE,
  evento_id UUID REFERENCES eventos(id) ON DELETE CASCADE,
  codigo_bilhete TEXT UNIQUE NOT NULL,
  estado TEXT DEFAULT 'activo',
  criado_em TIMESTAMP DEFAULT NOW(),
  UNIQUE (utilizador_id, evento_id)
);

CREATE TABLE IF NOT EXISTS oradores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evento_id UUID REFERENCES eventos(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  titulo TEXT,
  bio TEXT,
  email TEXT,
  criado_em TIMESTAMP DEFAULT NOW()
);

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

CREATE TABLE IF NOT EXISTS recuperacoes_palavra_passe (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  utilizador_id UUID REFERENCES utilizadores(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expira_em TIMESTAMP NOT NULL,
  usado_em TIMESTAMP,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS auditoria (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  utilizador_id UUID REFERENCES utilizadores(id) ON DELETE SET NULL,
  accao TEXT NOT NULL,
  entidade TEXT NOT NULL,
  entidade_id TEXT,
  detalhes JSONB,
  criado_em TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_utilizadores_email ON utilizadores(email);
CREATE INDEX IF NOT EXISTS idx_inscricoes_evento_id ON inscricoes(evento_id);
CREATE INDEX IF NOT EXISTS idx_inscricoes_utilizador_id ON inscricoes(utilizador_id);
CREATE INDEX IF NOT EXISTS idx_eventos_data_inicio ON eventos(data_inicio);
CREATE INDEX IF NOT EXISTS idx_eventos_categoria ON eventos(categoria);
CREATE INDEX IF NOT EXISTS idx_oradores_evento_id ON oradores(evento_id);
CREATE INDEX IF NOT EXISTS idx_sessoes_evento_id ON sessoes(evento_id);
CREATE INDEX IF NOT EXISTS idx_sessoes_inicio ON sessoes(inicio);
CREATE INDEX IF NOT EXISTS idx_recuperacoes_token_hash ON recuperacoes_palavra_passe(token_hash);
CREATE INDEX IF NOT EXISTS idx_recuperacoes_utilizador_id ON recuperacoes_palavra_passe(utilizador_id);
CREATE INDEX IF NOT EXISTS idx_auditoria_utilizador_id ON auditoria(utilizador_id);
CREATE INDEX IF NOT EXISTS idx_auditoria_accao ON auditoria(accao);
CREATE INDEX IF NOT EXISTS idx_auditoria_criado_em ON auditoria(criado_em);
