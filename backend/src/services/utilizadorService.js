import { supabase } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';

export async function obterUtilizadorPorEmail(email) {
  const { data, error } = await supabase
    .from('utilizadores')
    .select('*')
    .eq('email', email.toLowerCase())
    .maybeSingle();

  if (error) throw new ApiError(500, 'Erro ao consultar utilizador.', error.message);
  return data;
}

export async function obterUtilizadorPorId(id) {
  const { data, error } = await supabase
    .from('utilizadores')
    .select('id, nome, email, perfil, criado_em')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new ApiError(500, 'Erro ao consultar perfil.', error.message);
  return data;
}

export async function criarUtilizador({ nome, email, senha_hash, perfil }) {
  const { data, error } = await supabase
    .from('utilizadores')
    .insert({
      nome,
      email: email.toLowerCase(),
      senha_hash,
      perfil: perfil || 'estudante'
    })
    .select('id, nome, email, perfil, criado_em')
    .single();

  if (error?.code === '23505') {
    throw new ApiError(409, 'Este email já está registado.');
  }

  if (error) throw new ApiError(500, 'Erro ao criar utilizador.', error.message);
  return data;
}

export async function listarUtilizadores() {
  const { data, error } = await supabase
    .from('utilizadores')
    .select('id, nome, email, perfil, criado_em')
    .order('criado_em', { ascending: false });

  if (error) throw new ApiError(500, 'Erro ao listar utilizadores.', error.message);
  return data;
}

export async function actualizarPerfilUtilizador(id, perfil) {
  const { data, error } = await supabase
    .from('utilizadores')
    .update({ perfil })
    .eq('id', id)
    .select('id, nome, email, perfil, criado_em')
    .maybeSingle();

  if (error) throw new ApiError(500, 'Erro ao actualizar perfil do utilizador.', error.message);
  if (!data) throw new ApiError(404, 'Utilizador não encontrado.');
  return data;
}

export async function actualizarMeuPerfil(id, { nome, email }) {
  const { data, error } = await supabase
    .from('utilizadores')
    .update({ nome, email: email.toLowerCase() })
    .eq('id', id)
    .select('id, nome, email, perfil, criado_em')
    .maybeSingle();

  if (error?.code === '23505') {
    throw new ApiError(409, 'Este email já está registado noutra conta.');
  }

  if (error) throw new ApiError(500, 'Erro ao actualizar perfil.', error.message);
  if (!data) throw new ApiError(404, 'Utilizador não encontrado.');
  return data;
}
