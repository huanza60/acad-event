import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function gerarToken(utilizador) {
  return jwt.sign(
    {
      sub: utilizador.id,
      email: utilizador.email,
      perfil: utilizador.perfil
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function verificarToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
