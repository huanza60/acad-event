import { supabase } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';
import { gerarCodigoBilhete } from '../utils/bilhetes.js';
import { enviarConfirmacaoInscricao } from './emailService.js';
import { obterEventoPorId } from './eventoService.js';

export async function inscreverUtilizador(eventoId, utilizadorId) {
  const evento = await obterEventoPorId(eventoId);

  const { count, error: erroContagem } = await supabase
    .from('inscricoes')
    .select('id', { count: 'exact', head: true })
    .eq('evento_id', eventoId)
    .eq('estado', 'activo');

  if (erroContagem) throw new ApiError(500, 'Erro ao verificar capacidade.', erroContagem.message);

  if (count >= evento.capacidade) {
    throw new ApiError(409, 'A capacidade deste evento está esgotada.');
  }

  const { data, error } = await supabase
    .from('inscricoes')
    .insert({
      utilizador_id: utilizadorId,
      evento_id: eventoId,
      codigo_bilhete: gerarCodigoBilhete()
    })
    .select('*, eventos(id, titulo, local, data_inicio, data_fim), utilizadores(id, nome, email)')
    .single();

  if (error?.code === '23505') {
    throw new ApiError(409, 'Já existe uma inscrição sua neste evento.');
  }

  if (error) throw new ApiError(500, 'Erro ao criar inscrição.', error.message);

  await enviarConfirmacaoInscricao(data);
  return data;
}

export async function listarMinhasInscricoes(utilizadorId) {
  const { data, error } = await supabase
    .from('inscricoes')
    .select('id, codigo_bilhete, estado, criado_em, eventos(id, titulo, descricao, local, data_inicio, data_fim)')
    .eq('utilizador_id', utilizadorId)
    .order('criado_em', { ascending: false });

  if (error) throw new ApiError(500, 'Erro ao listar bilhetes.', error.message);
  return data;
}

export async function listarInscricoesDoEvento(eventoId) {
  await obterEventoPorId(eventoId);

  const { data, error } = await supabase
    .from('inscricoes')
    .select('id, codigo_bilhete, estado, criado_em, utilizadores(id, nome, email)')
    .eq('evento_id', eventoId)
    .order('criado_em', { ascending: false });

  if (error) throw new ApiError(500, 'Erro ao listar inscrições.', error.message);
  return data;
}

export async function fazerCheckIn(codigoBilhete) {
  const { data: inscricao, error: erroConsulta } = await supabase
    .from('inscricoes')
    .select('id, codigo_bilhete, estado, criado_em, eventos(id, titulo, local, data_inicio), utilizadores(id, nome, email)')
    .eq('codigo_bilhete', codigoBilhete.trim().toUpperCase())
    .maybeSingle();

  if (erroConsulta) throw new ApiError(500, 'Erro ao consultar bilhete.', erroConsulta.message);
  if (!inscricao) throw new ApiError(404, 'Bilhete não encontrado.');

  if (inscricao.estado === 'presente') {
    throw new ApiError(409, 'Este bilhete já foi validado.');
  }

  if (inscricao.estado !== 'activo') {
    throw new ApiError(409, `Este bilhete não está activo. Estado actual: ${inscricao.estado}.`);
  }

  const { data, error } = await supabase
    .from('inscricoes')
    .update({ estado: 'presente' })
    .eq('id', inscricao.id)
    .select('id, codigo_bilhete, estado, criado_em, eventos(id, titulo, local, data_inicio), utilizadores(id, nome, email)')
    .single();

  if (error) throw new ApiError(500, 'Erro ao validar bilhete.', error.message);
  return data;
}

export async function actualizarEstadoInscricao(id, estado) {
  const estadosPermitidos = ['activo', 'presente', 'ausente', 'cancelado'];

  if (!estadosPermitidos.includes(estado)) {
    throw new ApiError(400, 'Estado de inscrição inválido.');
  }

  const { data, error } = await supabase
    .from('inscricoes')
    .update({ estado })
    .eq('id', id)
    .select('id, codigo_bilhete, estado, criado_em, eventos(id, titulo, local, data_inicio), utilizadores(id, nome, email)')
    .maybeSingle();

  if (error) throw new ApiError(500, 'Erro ao actualizar estado da inscrição.', error.message);
  if (!data) throw new ApiError(404, 'Inscrição não encontrada.');
  return data;
}

export async function cancelarMinhaInscricao(id, utilizadorId) {
  const { data: inscricao, error: erroConsulta } = await supabase
    .from('inscricoes')
    .select('id, utilizador_id, estado')
    .eq('id', id)
    .maybeSingle();

  if (erroConsulta) throw new ApiError(500, 'Erro ao consultar inscrição.', erroConsulta.message);
  if (!inscricao) throw new ApiError(404, 'Inscrição não encontrada.');

  if (inscricao.utilizador_id !== utilizadorId) {
    throw new ApiError(403, 'Não pode cancelar uma inscrição de outro utilizador.');
  }

  if (inscricao.estado === 'presente') {
    throw new ApiError(409, 'Não é possível cancelar uma inscrição já validada no check-in.');
  }

  if (inscricao.estado === 'cancelado') {
    throw new ApiError(409, 'Esta inscrição já está cancelada.');
  }

  const { data, error } = await supabase
    .from('inscricoes')
    .update({ estado: 'cancelado' })
    .eq('id', id)
    .select('id, codigo_bilhete, estado, criado_em, eventos(id, titulo, descricao, local, data_inicio, data_fim)')
    .single();

  if (error) throw new ApiError(500, 'Erro ao cancelar inscrição.', error.message);
  return data;
}
