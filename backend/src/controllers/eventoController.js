import { z } from 'zod';
import {
  actualizarEvento,
  criarEvento,
  eliminarEvento,
  listarEventos,
  obterEventoPorId
} from '../services/eventoService.js';
import { registarAuditoria } from '../services/auditoriaService.js';

const eventoBody = z
  .object({
    titulo: z.string().min(3),
    descricao: z.string().min(10),
    categoria: z.enum(['seminario', 'palestra', 'workshop', 'conferencia', 'outro']).default('seminario'),
    local: z.string().min(2),
    data_inicio: z.string().datetime(),
    data_fim: z.string().datetime(),
    capacidade: z.coerce.number().int().positive(),
    oradores: z
      .array(
        z.object({
          nome: z.string().min(2),
          titulo: z.string().optional().or(z.literal('')),
          bio: z.string().optional().or(z.literal('')),
          email: z.string().email().optional().or(z.literal(''))
        })
      )
      .optional(),
    sessoes: z
      .array(
        z
          .object({
            titulo: z.string().min(2),
            descricao: z.string().optional().or(z.literal('')),
            inicio: z.string().datetime(),
            fim: z.string().datetime(),
            sala: z.string().optional().or(z.literal('')),
            orador_nome: z.string().optional().or(z.literal(''))
          })
          .refine((dados) => new Date(dados.fim) > new Date(dados.inicio), {
            message: 'O fim da sessão deve ser posterior ao início.',
            path: ['fim']
          })
      )
      .optional()
  })
  .refine((dados) => new Date(dados.data_fim) > new Date(dados.data_inicio), {
    message: 'A data de fim deve ser posterior à data de início.',
    path: ['data_fim']
  });

export const eventoSchema = z.object({ body: eventoBody });
export const eventoParamsSchema = z.object({ params: z.object({ id: z.string().uuid() }) });
export const actualizarEventoSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: eventoBody
});

export async function index(req, res) {
  res.json({ eventos: await listarEventos() });
}

export async function show(req, res) {
  res.json({ evento: await obterEventoPorId(req.params.id) });
}

export async function store(req, res) {
  const evento = await criarEvento(req.body, req.utilizador.id);
  await registarAuditoria({
    utilizadorId: req.utilizador.id,
    accao: 'criar_evento',
    entidade: 'evento',
    entidadeId: evento.id,
    detalhes: { titulo: evento.titulo }
  });
  res.status(201).json({ evento });
}

export async function update(req, res) {
  const evento = await actualizarEvento(req.params.id, req.body);
  await registarAuditoria({
    utilizadorId: req.utilizador.id,
    accao: 'editar_evento',
    entidade: 'evento',
    entidadeId: evento.id,
    detalhes: { titulo: evento.titulo }
  });
  res.json({ evento });
}

export async function destroy(req, res) {
  await eliminarEvento(req.params.id);
  await registarAuditoria({
    utilizadorId: req.utilizador.id,
    accao: 'eliminar_evento',
    entidade: 'evento',
    entidadeId: req.params.id
  });
  res.status(204).send();
}
