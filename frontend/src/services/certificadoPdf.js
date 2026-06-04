import { formatarData } from './formatar.js';

function limparNomeFicheiro(valor) {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

export async function descarregarCertificadoPdf(inscricao, utilizador) {
  const { jsPDF } = await import('jspdf');
  const evento = inscricao.eventos || {};
  const nome = utilizador?.nome || 'Participante';

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, 297, 210, 'F');

  doc.setDrawColor(15, 118, 110);
  doc.setLineWidth(2);
  doc.rect(14, 14, 269, 182);

  doc.setDrawColor(180, 83, 9);
  doc.setLineWidth(0.6);
  doc.rect(20, 20, 257, 170);

  doc.setTextColor(15, 118, 110);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.text('AcadEvent', 148.5, 45, { align: 'center' });

  doc.setTextColor(23, 33, 43);
  doc.setFontSize(24);
  doc.text('Certificado de Participação', 148.5, 68, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(82, 97, 112);
  doc.text('Certifica-se que', 148.5, 88, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(25);
  doc.setTextColor(23, 33, 43);
  doc.text(nome, 148.5, 105, { align: 'center', maxWidth: 230 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(82, 97, 112);
  doc.text('participou no evento', 148.5, 121, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(23, 33, 43);
  doc.text(evento.titulo || 'Evento académico', 148.5, 137, { align: 'center', maxWidth: 230 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(82, 97, 112);
  doc.text(`${evento.local || 'Local por confirmar'} · ${formatarData(evento.data_inicio)}`, 148.5, 151, {
    align: 'center'
  });

  doc.setTextColor(15, 95, 89);
  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  doc.text(`Código de validação: ${inscricao.codigo_bilhete}`, 148.5, 169, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(130, 143, 156);
  doc.text(`Emitido em ${formatarData(new Date().toISOString())}`, 148.5, 181, { align: 'center' });

  const ficheiroEvento = limparNomeFicheiro(evento.titulo || 'evento');
  const ficheiroNome = limparNomeFicheiro(nome);
  doc.save(`certificado-${ficheiroEvento}-${ficheiroNome}.pdf`);
}
