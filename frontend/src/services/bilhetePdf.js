import { labelEstado } from './estados.js';
import { formatarData } from './formatar.js';

function limparNomeFicheiro(valor) {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

export async function descarregarBilhetePdf(inscricao, utilizador) {
  const [{ jsPDF }, QRCode] = await Promise.all([import('jspdf'), import('qrcode')]);
  const evento = inscricao.eventos || {};
  const qrDataUrl = await QRCode.default.toDataURL(inscricao.codigo_bilhete, {
    margin: 2,
    width: 280
  });

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const largura = 297;
  const altura = 210;
  const cardX = 22;
  const cardY = 28;
  const cardW = 253;
  const cardH = 154;
  const verde = [15, 118, 110];
  const texto = [23, 33, 43];
  const cinza = [82, 97, 112];

  doc.setFillColor(245, 247, 251);
  doc.rect(0, 0, largura, altura, 'F');

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(219, 227, 236);
  doc.roundedRect(cardX, cardY, cardW, cardH, 5, 5, 'FD');

  doc.setFillColor(15, 118, 110);
  doc.roundedRect(cardX, cardY, cardW, 34, 5, 5, 'F');
  doc.setFillColor(15, 118, 110);
  doc.rect(cardX, cardY + 24, cardW, 10, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('AcadEvent', cardX + 14, cardY + 20);
  doc.setFontSize(11);
  doc.text('Bilhete digital de evento académico', cardX + 14, cardY + 29);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(labelEstado(inscricao.estado).toUpperCase(), cardX + cardW - 14, cardY + 20, { align: 'right' });

  doc.setTextColor(...texto);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text(evento.titulo || 'Evento académico', cardX + 14, cardY + 54, { maxWidth: 148 });

  doc.setDrawColor(219, 227, 236);
  doc.line(cardX + 170, cardY + 44, cardX + 170, cardY + cardH - 16);
  doc.setDrawColor(191, 208, 223);
  doc.setLineDashPattern([2, 2], 0);
  doc.line(cardX + 170, cardY + 48, cardX + 170, cardY + cardH - 20);
  doc.setLineDashPattern([], 0);

  const linhaBase = cardY + 78;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...cinza);
  doc.text('Titular', cardX + 14, linhaBase);
  doc.text('Email', cardX + 14, linhaBase + 16);
  doc.text('Local', cardX + 14, linhaBase + 32);
  doc.text('Data', cardX + 14, linhaBase + 48);

  doc.setTextColor(...texto);
  doc.setFont('helvetica', 'bold');
  doc.text(utilizador?.nome || 'Utilizador autenticado', cardX + 42, linhaBase);
  doc.text(utilizador?.email || 'Email do utilizador', cardX + 42, linhaBase + 16);
  doc.text(evento.local || 'Por confirmar', cardX + 42, linhaBase + 32);
  doc.text(formatarData(evento.data_inicio), cardX + 42, linhaBase + 48);

  doc.setFillColor(228, 245, 241);
  doc.roundedRect(cardX + 14, cardY + 132, 142, 22, 3, 3, 'F');
  doc.setTextColor(15, 95, 89);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Código do bilhete', cardX + 22, cardY + 140);
  doc.setFont('courier', 'bold');
  doc.setFontSize(12);
  doc.text(inscricao.codigo_bilhete, cardX + 22, cardY + 149);

  doc.setFillColor(251, 252, 254);
  doc.setDrawColor(219, 227, 236);
  doc.roundedRect(cardX + 187, cardY + 52, 58, 58, 3, 3, 'FD');
  doc.addImage(qrDataUrl, 'PNG', cardX + 191, cardY + 56, 50, 50);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...cinza);
  doc.text('Apresente este QR Code no check-in.', cardX + 216, cardY + 121, { align: 'center' });
  doc.text('O código só pode ser validado uma vez.', cardX + 216, cardY + 128, { align: 'center' });

  doc.setFillColor(250, 250, 250);
  doc.roundedRect(cardX + 184, cardY + 138, 64, 20, 3, 3, 'F');
  doc.setTextColor(130, 143, 156);
  doc.setFontSize(8);
  doc.text('VALIDAÇÃO', cardX + 216, cardY + 146, { align: 'center' });
  doc.setTextColor(...verde);
  doc.setFont('helvetica', 'bold');
  doc.text('AcadEvent Check-in', cardX + 216, cardY + 154, { align: 'center' });

  doc.setTextColor(130, 143, 156);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Gerado em ${formatarData(new Date().toISOString())}`, cardX + 14, cardY + cardH + 11);
  doc.text('Guarde este ficheiro ou apresente o bilhete no telemóvel.', cardX + cardW - 14, cardY + cardH + 11, {
    align: 'right'
  });

  const nome = limparNomeFicheiro(evento.titulo || 'bilhete');
  doc.save(`bilhete-${nome}-${inscricao.codigo_bilhete}.pdf`);
}
