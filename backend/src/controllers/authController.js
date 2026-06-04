import bcrypt from 'bcrypt';
import { z } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { gerarToken } from '../utils/tokens.js';
import { actualizarMeuPerfil, criarUtilizador, obterUtilizadorPorEmail } from '../services/utilizadorService.js';
import { pedirRecuperacao, redefinirPalavraPasse } from '../services/recuperacaoService.js';

export const registoSchema = z.object({
  body: z.object({
    nome: z.string().min(2, 'Indique o nome completo.'),
    email: z.string().email('Indique um email válido.'),
    palavra_passe: z.string().min(6, 'A palavra-passe deve ter pelo menos 6 caracteres.')
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Indique um email válido.'),
    palavra_passe: z.string().min(1, 'Indique a palavra-passe.')
  })
});

export const pedirRecuperacaoSchema = z.object({
  body: z.object({
    email: z.string().email('Indique um email válido.')
  })
});

export const redefinirPalavraPasseSchema = z.object({
  body: z.object({
    token: z.string().min(20, 'Token inválido.'),
    palavra_passe: z.string().min(6, 'A nova palavra-passe deve ter pelo menos 6 caracteres.')
  })
});

export const actualizarPerfilSchema = z.object({
  body: z.object({
    nome: z.string().min(2, 'Indique o nome completo.'),
    email: z.string().email('Indique um email válido.')
  })
});

export async function registar(req, res) {
  const { nome, email, palavra_passe } = req.body;
  const senha_hash = await bcrypt.hash(palavra_passe, 12);
  const utilizador = await criarUtilizador({ nome, email, senha_hash, perfil: 'estudante' });
  const token = gerarToken(utilizador);

  res.status(201).json({ utilizador, token });
}

export async function login(req, res) {
  const { email, palavra_passe } = req.body;
  const utilizador = await obterUtilizadorPorEmail(email);

  if (!utilizador) {
    throw new ApiError(401, 'Email ou palavra-passe incorrectos.');
  }

  const palavraPasseValida = await bcrypt.compare(palavra_passe, utilizador.senha_hash);

  if (!palavraPasseValida) {
    throw new ApiError(401, 'Email ou palavra-passe incorrectos.');
  }

  const { senha_hash, ...perfil } = utilizador;
  res.json({ utilizador: perfil, token: gerarToken(perfil) });
}

export async function perfil(req, res) {
  res.json({ utilizador: req.utilizador });
}

export async function recuperarPalavraPasse(req, res) {
  await pedirRecuperacao(req.body.email);
  res.json({ mensagem: 'Se o email existir, receberá instruções para recuperar a palavra-passe.' });
}

export async function redefinir(req, res) {
  await redefinirPalavraPasse(req.body.token, req.body.palavra_passe);
  res.json({ mensagem: 'Palavra-passe actualizada com sucesso.' });
}

export async function actualizarPerfil(req, res) {
  res.json({ utilizador: await actualizarMeuPerfil(req.utilizador.id, req.body) });
}
