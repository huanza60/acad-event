import { Router } from 'express';
import {
  actualizarEstado,
  cancelarMinha,
  checkIn,
  checkInSchema,
  estadoInscricaoSchema,
  eventoIdParamsSchema,
  inscricaoIdParamsSchema,
  minhas,
  porEvento,
  store
} from '../controllers/inscricaoController.js';
import { autenticar, autorizarAdministrador } from '../middlewares/authMiddleware.js';
import { validar } from '../middlewares/validar.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const inscricaoRoutes = Router();

inscricaoRoutes.post('/check-in/validar', autenticar, autorizarAdministrador, validar(checkInSchema), asyncHandler(checkIn));
inscricaoRoutes.patch('/:id/estado', autenticar, autorizarAdministrador, validar(estadoInscricaoSchema), asyncHandler(actualizarEstado));
inscricaoRoutes.patch('/:id/cancelar', autenticar, validar(inscricaoIdParamsSchema), asyncHandler(cancelarMinha));
inscricaoRoutes.post('/:eventoId', autenticar, validar(eventoIdParamsSchema), asyncHandler(store));
inscricaoRoutes.get('/minhas', autenticar, asyncHandler(minhas));
inscricaoRoutes.get('/evento/:eventoId', autenticar, autorizarAdministrador, validar(eventoIdParamsSchema), asyncHandler(porEvento));
