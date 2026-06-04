import crypto from 'crypto';

export function gerarCodigoBilhete() {
  const bloco = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `ACAD-${Date.now().toString(36).toUpperCase()}-${bloco}`;
}
