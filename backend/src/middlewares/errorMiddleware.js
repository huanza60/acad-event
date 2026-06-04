import { ZodError } from 'zod';

export function notFound(req, res) {
  res.status(404).json({ mensagem: 'Rota não encontrada.' });
}

export function errorMiddleware(erro, req, res, next) {
  if (erro instanceof ZodError) {
    return res.status(400).json({
      mensagem: 'Dados inválidos.',
      erros: erro.errors.map((item) => ({
        campo: item.path.join('.'),
        mensagem: item.message
      }))
    });
  }

  const status = erro.status || 500;
  const resposta = {
    mensagem: erro.message || 'Erro interno do servidor.'
  };

  if (erro.detalhes) {
    resposta.detalhes = erro.detalhes;
  }

  if (status === 500) {
    resposta.mensagem = 'Erro interno do servidor.';
  }

  res.status(status).json(resposta);
}
