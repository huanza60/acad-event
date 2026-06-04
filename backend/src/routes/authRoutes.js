import { Router } from 'express';
import {
  actualizarPerfil,
  actualizarPerfilSchema,
  login,
  loginSchema,
  pedirRecuperacaoSchema,
  perfil,
  recuperarPalavraPasse,
  redefinir,
  redefinirPalavraPasseSchema,
  registar,
  registoSchema
} from '../controllers/authController.js';
import { autenticar } from '../middlewares/authMiddleware.js';
import { validar } from '../middlewares/validar.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authRoutes = Router();

authRoutes.post('/registo', validar(registoSchema), asyncHandler(registar));
authRoutes.post('/login', validar(loginSchema), asyncHandler(login));
authRoutes.post('/recuperar-palavra-passe', validar(pedirRecuperacaoSchema), asyncHandler(recuperarPalavraPasse));
authRoutes.post('/redefinir-palavra-passe', validar(redefinirPalavraPasseSchema), asyncHandler(redefinir));
authRoutes.get('/perfil', autenticar, asyncHandler(perfil));
authRoutes.put('/perfil', autenticar, validar(actualizarPerfilSchema), asyncHandler(actualizarPerfil));
