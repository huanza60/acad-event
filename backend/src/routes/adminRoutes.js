import { Router } from 'express';
import {
  alterarPerfil,
  auditoria,
  estatisticas,
  lembreteParamsSchema,
  lembretesEvento,
  perfilUtilizadorSchema,
  utilizadores
} from '../controllers/adminController.js';
import { autenticar, autorizarAdministrador } from '../middlewares/authMiddleware.js';
import { validar } from '../middlewares/validar.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const adminRoutes = Router();

adminRoutes.get('/estatisticas', autenticar, autorizarAdministrador, asyncHandler(estatisticas));
adminRoutes.get('/auditoria', autenticar, autorizarAdministrador, asyncHandler(auditoria));
adminRoutes.post('/eventos/:eventoId/lembretes', autenticar, autorizarAdministrador, validar(lembreteParamsSchema), asyncHandler(lembretesEvento));
adminRoutes.get('/utilizadores', autenticar, autorizarAdministrador, asyncHandler(utilizadores));
adminRoutes.patch('/utilizadores/:id/perfil', autenticar, autorizarAdministrador, validar(perfilUtilizadorSchema), asyncHandler(alterarPerfil));
