import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

function criarTransporter() {
  if (!env.smtpHost) {
    return nodemailer.createTransport({
      jsonTransport: true
    });
  }

  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth:
      env.smtpUser && env.smtpPass
        ? {
            user: env.smtpUser,
            pass: env.smtpPass
          }
        : undefined
  });
}

const transporter = criarTransporter();

export async function enviarEmail({ para, assunto, texto, html }) {
  const info = await transporter.sendMail({
    from: env.emailFrom,
    to: para,
    subject: assunto,
    text: texto,
    html
  });

  if (!env.smtpHost && env.nodeEnv !== 'test') {
    console.info('Email gerado em modo local:', info.message);
  }

  return info;
}

export async function enviarConfirmacaoInscricao(inscricao) {
  const evento = inscricao.eventos;
  const utilizador = inscricao.utilizadores;
  const dataEvento = evento?.data_inicio ? new Date(evento.data_inicio).toLocaleString('pt-MZ') : 'Data por confirmar';

  return enviarEmail({
    para: utilizador.email,
    assunto: `Confirmação de inscrição - ${evento.titulo}`,
    texto: [
      `Olá, ${utilizador.nome}.`,
      '',
      `A sua inscrição no evento "${evento.titulo}" foi confirmada.`,
      `Local: ${evento.local}`,
      `Data: ${dataEvento}`,
      `Código do bilhete: ${inscricao.codigo_bilhete}`,
      '',
      'Apresente o bilhete digital no dia do evento.',
      'AcadEvent'
    ].join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #17212b;">
        <h2>Inscrição confirmada</h2>
        <p>Olá, <strong>${utilizador.nome}</strong>.</p>
        <p>A sua inscrição no evento <strong>${evento.titulo}</strong> foi confirmada.</p>
        <ul>
          <li><strong>Local:</strong> ${evento.local}</li>
          <li><strong>Data:</strong> ${dataEvento}</li>
          <li><strong>Código do bilhete:</strong> ${inscricao.codigo_bilhete}</li>
        </ul>
        <p>Apresente o bilhete digital no dia do evento.</p>
        <p>AcadEvent</p>
      </div>
    `
  });
}

export async function enviarLembreteEvento({ para, nome, evento }) {
  const dataEvento = evento?.data_inicio ? new Date(evento.data_inicio).toLocaleString('pt-MZ') : 'Data por confirmar';

  return enviarEmail({
    para,
    assunto: `Lembrete - ${evento.titulo}`,
    texto: [
      `Olá, ${nome}.`,
      '',
      `Este é um lembrete da sua inscrição no evento "${evento.titulo}".`,
      `Local: ${evento.local}`,
      `Data: ${dataEvento}`,
      '',
      'Leve o seu bilhete digital para o check-in.',
      'AcadEvent'
    ].join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #17212b;">
        <h2>Lembrete de evento</h2>
        <p>Olá, <strong>${nome}</strong>.</p>
        <p>Este é um lembrete da sua inscrição no evento <strong>${evento.titulo}</strong>.</p>
        <ul>
          <li><strong>Local:</strong> ${evento.local}</li>
          <li><strong>Data:</strong> ${dataEvento}</li>
        </ul>
        <p>Leve o seu bilhete digital para o check-in.</p>
        <p>AcadEvent</p>
      </div>
    `
  });
}
