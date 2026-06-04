import { z } from 'zod';
import { enviarLembretesEvento, obterEstatisticas } from '../services/adminService.js';
import { listarAuditoria, registarAuditoria } from '../services/auditoriaService.js';
import { actualizarPerfilUtilizador, listarUtilizadores } from '../services/utilizadorService.js';

export const lembreteParamsSchema = z.object({
  params: z.object({ eventoId: z.string().uuid() })
});

export const perfilUtilizadorSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    perfil: z.enum(['estudante', 'administrador'])
  })
});

export async function estatisticas(req, res) {
  res.json({ estatisticas: await obterEstatisticas() });
}

export async function lembretesEvento(req, res) {
  const resultado = await enviarLembretesEvento(req.params.eventoId);
  await registarAuditoria({
    utilizadorId: req.utilizador.id,
    accao: 'enviar_lembretes',
    entidade: 'evento',
    entidadeId: req.params.eventoId,
    detalhes: resultado
  });
  res.json({ resultado });
}

export async function utilizadores(req, res) {
  res.json({ utilizadores: await listarUtilizadores() });
}

export async function alterarPerfil(req, res) {
  const utilizador = await actualizarPerfilUtilizador(req.params.id, req.body.perfil);
  await registarAuditoria({
    utilizadorId: req.utilizador.id,
    accao: 'alterar_perfil',
    entidade: 'utilizador',
    entidadeId: req.params.id,
    detalhes: { perfil: req.body.perfil, email: utilizador.email }
  });
  res.json({ utilizador });
}

export async function auditoria(req, res) {
  res.json({ auditoria: await listarAuditoria() });
}
