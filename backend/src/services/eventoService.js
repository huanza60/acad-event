import { supabase } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';

const camposEvento = `
  id,
  titulo,
  descricao,
  categoria,
  local,
  data_inicio,
  data_fim,
  capacidade,
  criado_por,
  criado_em,
  oradores(id, nome, titulo, bio, email),
  sessoes(id, titulo, descricao, inicio, fim, sala, orador_nome),
  criador:utilizadores (id, nome, email)
`;

function separarOradores(dados) {
  const { oradores = [], sessoes = [], ...evento } = dados;
  return { evento, oradores, sessoes };
}

async function guardarOradores(eventoId, oradores) {
  await supabase.from('oradores').delete().eq('evento_id', eventoId);

  const limpos = (oradores || [])
    .filter((orador) => orador.nome?.trim())
    .map((orador) => ({
      evento_id: eventoId,
      nome: orador.nome.trim(),
      titulo: orador.titulo?.trim() || null,
      bio: orador.bio?.trim() || null,
      email: orador.email?.trim() || null
    }));

  if (limpos.length === 0) return [];

  const { data, error } = await supabase
    .from('oradores')
    .insert(limpos)
    .select('id, nome, titulo, bio, email');

  if (error) throw new ApiError(500, 'Erro ao guardar oradores.', error.message);
  return data;
}

async function guardarSessoes(eventoId, sessoes) {
  await supabase.from('sessoes').delete().eq('evento_id', eventoId);

  const limpas = (sessoes || [])
    .filter((sessao) => sessao.titulo?.trim() && sessao.inicio && sessao.fim)
    .map((sessao) => ({
      evento_id: eventoId,
      titulo: sessao.titulo.trim(),
      descricao: sessao.descricao?.trim() || null,
      inicio: sessao.inicio,
      fim: sessao.fim,
      sala: sessao.sala?.trim() || null,
      orador_nome: sessao.orador_nome?.trim() || null
    }));

  if (limpas.length === 0) return [];

  const { data, error } = await supabase
    .from('sessoes')
    .insert(limpas)
    .select('id, titulo, descricao, inicio, fim, sala, orador_nome');

  if (error) throw new ApiError(500, 'Erro ao guardar sessões da agenda.', error.message);
  return data;
}

export async function listarEventos() {
  const { data, error } = await supabase
    .from('eventos')
    .select(camposEvento)
    .order('data_inicio', { ascending: true });

  if (error) throw new ApiError(500, 'Erro ao listar eventos.', error.message);
  return data;
}

export async function obterEventoPorId(id) {
  const { data, error } = await supabase
    .from('eventos')
    .select(camposEvento)
    .eq('id', id)
    .maybeSingle();

  if (error) throw new ApiError(500, 'Erro ao consultar evento.', error.message);
  if (!data) throw new ApiError(404, 'Evento não encontrado.');
  return data;
}

export async function criarEvento(dados, utilizadorId) {
  const { evento, oradores, sessoes } = separarOradores(dados);
  const { data, error } = await supabase
    .from('eventos')
    .insert({ ...evento, criado_por: utilizadorId })
    .select(camposEvento)
    .single();

  if (error) throw new ApiError(500, 'Erro ao criar evento.', error.message);
  await guardarOradores(data.id, oradores);
  await guardarSessoes(data.id, sessoes);
  return obterEventoPorId(data.id);
}

export async function actualizarEvento(id, dados) {
  const { evento, oradores, sessoes } = separarOradores(dados);
  const { data, error } = await supabase
    .from('eventos')
    .update(evento)
    .eq('id', id)
    .select(camposEvento)
    .maybeSingle();

  if (error) throw new ApiError(500, 'Erro ao actualizar evento.', error.message);
  if (!data) throw new ApiError(404, 'Evento não encontrado.');
  await guardarOradores(id, oradores);
  await guardarSessoes(id, sessoes);
  return obterEventoPorId(id);
}

export async function eliminarEvento(id) {
  await obterEventoPorId(id);

  const { error } = await supabase.from('eventos').delete().eq('id', id);
  if (error) throw new ApiError(500, 'Erro ao eliminar evento.', error.message);
}
