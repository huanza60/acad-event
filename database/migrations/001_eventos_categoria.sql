ALTER TABLE eventos
ADD COLUMN IF NOT EXISTS categoria TEXT NOT NULL DEFAULT 'seminario';

CREATE INDEX IF NOT EXISTS idx_eventos_categoria ON eventos(categoria);
