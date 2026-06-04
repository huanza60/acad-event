import { z } from 'zod';
import {
  actualizarEstadoInscricao,
  cancelarMinhaInscricao,
  fazerCheckIn,
  inscreverUtilizador,
  listarInscricoesDoEvento,
  listarMinhasInscricoes
} from '../services/inscricaoService.js';
import { registarAuditoria } from '../services/auditoriaService.js';

export const eventoIdParamsSchema = z.object({
  params: z.object({ eventoId: z.string().uuid() })
});

export const checkInSchema = z.object({
  body: z.object({
    codigo_bilhete: z.string().min(8, 'Indique o código do bilhete.')
  })
});

export const estadoInscricaoSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    estado: z.enum(['activo', 'presente', 'ausente', 'cancelado'])
  })
});

export const inscricaoIdParamsSchema = z.object({
  params: z.object({ id: z.string().uuid() })
});

export async function store(req, res) {
  const inscricao = await inscreverUtilizador(req.params.eventoId, req.utilizador.id);
  res.status(201).json({ inscricao });
}

export async function minhas(req, res) {
  res.json({ inscricoes: await listarMinhasInscricoes(req.utilizador.id) });
}

export async function porEvento(req, res) {
  res.json({ inscricoes: await listarInscricoesDoEvento(req.params.eventoId) });
}

export async function checkIn(req, res) {
  const inscricao = await fazerCheckIn(req.body.codigo_bilhete);
  await registarAuditoria({
    utilizadorId: req.utilizador.id,
    accao: 'check_in',
    entidade: 'inscricao',
    entidadeId: inscricao.id,
    detalhes: { codigo_bilhete: inscricao.codigo_bilhete, estado: inscricao.estado }
  });
  res.json({ inscricao });
}

export async function actualizarEstado(req, res) {
  const inscricao = await actualizarEstadoInscricao(req.params.id, req.body.estado);
  await registarAuditoria({
    utilizadorId: req.utilizador.id,
    accao: 'alterar_estado_inscricao',
    entidade: 'inscricao',
    entidadeId: req.params.id,
    detalhes: { estado: req.body.estado, codigo_bilhete: inscricao.codigo_bilhete }
  });
  res.json({ inscricao });
}

export async function cancelarMinha(req, res) {
  res.json({ inscricao: await cancelarMinhaInscricao(req.params.id, req.utilizador.id) });
}
