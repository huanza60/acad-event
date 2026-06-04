import { Router } from 'express';
import {
  actualizarEventoSchema,
  destroy,
  eventoParamsSchema,
  eventoSchema,
  index,
  show,
  store,
  update
} from '../controllers/eventoController.js';
import { autenticar, autorizarAdministrador } from '../middlewares/authMiddleware.js';
import { validar } from '../middlewares/validar.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const eventoRoutes = Router();

eventoRoutes.get('/', asyncHandler(index));
eventoRoutes.get('/:id', validar(eventoParamsSchema), asyncHandler(show));
eventoRoutes.post('/', autenticar, autorizarAdministrador, validar(eventoSchema), asyncHandler(store));
eventoRoutes.put('/:id', autenticar, autorizarAdministrador, validar(actualizarEventoSchema), asyncHandler(update));
eventoRoutes.delete('/:id', autenticar, autorizarAdministrador, validar(eventoParamsSchema), asyncHandler(destroy));
