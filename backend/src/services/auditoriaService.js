import { supabase } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';

export async function registarAuditoria({ utilizadorId, accao, entidade, entidadeId = null, detalhes = null }) {
  const { error } = await supabase.from('auditoria').insert({
    utilizador_id: utilizadorId,
    accao,
    entidade,
    entidade_id: entidadeId,
    detalhes
  });

  if (error) {
    console.error('Erro ao registar auditoria:', error.message);
  }
}

export async function listarAuditoria() {
  const { data, error } = await supabase
    .from('auditoria')
    .select('id, accao, entidade, entidade_id, detalhes, criado_em, utilizadores(id, nome, email)')
    .order('criado_em', { ascending: false })
    .limit(200);

  if (error) throw new ApiError(500, 'Erro ao listar auditoria.', error.message);
  return data;
}
