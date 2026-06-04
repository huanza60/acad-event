import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { supabase } from '../config/supabase.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { enviarEmail } from './emailService.js';
import { obterUtilizadorPorEmail } from './utilizadorService.js';

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function pedirRecuperacao(email) {
  const utilizador = await obterUtilizadorPorEmail(email);

  if (!utilizador) {
    return;
  }

  const token = crypto.randomBytes(32).toString('hex');
  const token_hash = hashToken(token);
  const expira_em = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  const { error } = await supabase.from('recuperacoes_palavra_passe').insert({
    utilizador_id: utilizador.id,
    token_hash,
    expira_em
  });

  if (error) throw new ApiError(500, 'Erro ao gerar recuperação de palavra-passe.', error.message);

  const link = `${env.frontendUrl}/redefinir-palavra-passe?token=${token}`;

  if (env.nodeEnv !== 'production') {
    console.info(`Link de recuperação AcadEvent para ${utilizador.email}: ${link}`);
  }

  await enviarEmail({
    para: utilizador.email,
    assunto: 'Recuperação de palavra-passe - AcadEvent',
    texto: [
      `Olá, ${utilizador.nome}.`,
      '',
      'Recebemos um pedido para redefinir a sua palavra-passe.',
      `Abra este link para criar uma nova palavra-passe: ${link}`,
      '',
      'Este link expira em 1 hora.',
      'Se não fez este pedido, ignore este email.'
    ].join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #17212b;">
        <h2>Recuperação de palavra-passe</h2>
        <p>Olá, <strong>${utilizador.nome}</strong>.</p>
        <p>Recebemos um pedido para redefinir a sua palavra-passe.</p>
        <p><a href="${link}">Criar nova palavra-passe</a></p>
        <p>Este link expira em 1 hora.</p>
        <p>Se não fez este pedido, ignore este email.</p>
      </div>
    `
  });
}

export async function redefinirPalavraPasse(token, novaPalavraPasse) {
  const token_hash = hashToken(token);

  const { data: recuperacao, error: erroConsulta } = await supabase
    .from('recuperacoes_palavra_passe')
    .select('id, utilizador_id, expira_em, usado_em')
    .eq('token_hash', token_hash)
    .maybeSingle();

  if (erroConsulta) throw new ApiError(500, 'Erro ao consultar token de recuperação.', erroConsulta.message);
  if (!recuperacao || recuperacao.usado_em) throw new ApiError(400, 'Token de recuperação inválido.');
  if (new Date(recuperacao.expira_em) < new Date()) throw new ApiError(400, 'Token de recuperação expirado.');

  const senha_hash = await bcrypt.hash(novaPalavraPasse, 12);

  const { error: erroSenha } = await supabase
    .from('utilizadores')
    .update({ senha_hash })
    .eq('id', recuperacao.utilizador_id);

  if (erroSenha) throw new ApiError(500, 'Erro ao actualizar palavra-passe.', erroSenha.message);

  const { error: erroUso } = await supabase
    .from('recuperacoes_palavra_passe')
    .update({ usado_em: new Date().toISOString() })
    .eq('id', recuperacao.id);

  if (erroUso) throw new ApiError(500, 'Erro ao concluir recuperação.', erroUso.message);
}
