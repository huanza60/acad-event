import { ApiError } from '../utils/ApiError.js';
import { verificarToken } from '../utils/tokens.js';
import { obterUtilizadorPorId } from '../services/utilizadorService.js';

export async function autenticar(req, res, next) {
  try {
    const cabecalho = req.headers.authorization;
    const token = cabecalho?.startsWith('Bearer ') ? cabecalho.slice(7) : null;

    if (!token) {
      throw new ApiError(401, 'Autenticação necessária.');
    }

    const payload = verificarToken(token);
    const utilizador = await obterUtilizadorPorId(payload.sub);

    if (!utilizador) {
      throw new ApiError(401, 'Sessão inválida.');
    }

    req.utilizador = utilizador;
    next();
  } catch (erro) {
    next(erro.status ? erro : new ApiError(401, 'Token inválido ou expirado.'));
  }
}

export function autorizarAdministrador(req, res, next) {
  if (req.utilizador?.perfil !== 'administrador') {
    return next(new ApiError(403, 'Acesso reservado ao administrador.'));
  }

  next();
}
