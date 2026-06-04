import { supabase } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';
import { enviarLembreteEvento } from './emailService.js';
import { obterEventoPorId } from './eventoService.js';

export async function obterEstatisticas() {
  const [eventos, inscricoes, utilizadores, eventosComInscricoes, inscricoesDetalhadas] = await Promise.all([
    supabase.from('eventos').select('id', { count: 'exact', head: true }),
    supabase.from('inscricoes').select('id', { count: 'exact', head: true }),
    supabase.from('utilizadores').select('id', { count: 'exact', head: true }),
    supabase.from('eventos').select('id, titulo, capacidade, data_inicio, inscricoes(id, estado)'),
    supabase.from('inscricoes').select('estado, criado_em')
  ]);

  const erro = [eventos, inscricoes, utilizadores, eventosComInscricoes, inscricoesDetalhadas].find((resultado) => resultado.error)?.error;
  if (erro) throw new ApiError(500, 'Erro ao obter estatísticas.', erro.message);

  const contagemPorEstado = (inscricoesDetalhadas.data || []).reduce(
    (acc, inscricao) => {
      acc[inscricao.estado] = (acc[inscricao.estado] || 0) + 1;
      return acc;
    },
    { activo: 0, presente: 0, ausente: 0, cancelado: 0 }
  );

  const eventosRelatorio = (eventosComInscricoes.data || []).map((evento) => {
    const inscricoesEvento = evento.inscricoes || [];
    const activos = inscricoesEvento.filter((inscricao) => inscricao.estado === 'activo').length;
    const presentes = inscricoesEvento.filter((inscricao) => inscricao.estado === 'presente').length;
    const cancelados = inscricoesEvento.filter((inscricao) => inscricao.estado === 'cancelado').length;
    const ausentes = inscricoesEvento.filter((inscricao) => inscricao.estado === 'ausente').length;
    const totalValidos = activos + presentes + ausentes;
    const ocupacao = evento.capacidade ? Math.round((totalValidos / evento.capacidade) * 100) : 0;

    return {
      evento_id: evento.id,
      titulo: evento.titulo,
      data_inicio: evento.data_inicio,
      capacidade: evento.capacidade,
      total_inscricoes: inscricoesEvento.length,
      activos,
      presentes,
      ausentes,
      cancelados,
      ocupacao
    };
  });

  const capacidadeTotal = eventosRelatorio.reduce((total, evento) => total + (evento.capacidade || 0), 0);
  const ocupacaoMedia = eventosRelatorio.length
    ? Math.round(eventosRelatorio.reduce((total, evento) => total + evento.ocupacao, 0) / eventosRelatorio.length)
    : 0;

  return {
    total_eventos: eventos.count || 0,
    total_inscricoes: inscricoes.count || 0,
    total_utilizadores: utilizadores.count || 0,
    capacidade_total: capacidadeTotal,
    ocupacao_media: ocupacaoMedia,
    inscricoes_por_estado: contagemPorEstado,
    inscricoes_por_evento: eventosRelatorio
  };
}

export async function enviarLembretesEvento(eventoId) {
  const evento = await obterEventoPorId(eventoId);

  const { data: inscricoes, error } = await supabase
    .from('inscricoes')
    .select('id, estado, utilizadores(id, nome, email)')
    .eq('evento_id', eventoId)
    .eq('estado', 'activo');

  if (error) throw new ApiError(500, 'Erro ao consultar participantes para lembrete.', error.message);

  const resultados = await Promise.allSettled(
    (inscricoes || []).map((inscricao) =>
      enviarLembreteEvento({
        para: inscricao.utilizadores.email,
        nome: inscricao.utilizadores.nome,
        evento
      })
    )
  );

  const enviados = resultados.filter((resultado) => resultado.status === 'fulfilled').length;
  const falhados = resultados.length - enviados;

  return {
    evento_id: eventoId,
    total_destinatarios: inscricoes?.length || 0,
    enviados,
    falhados
  };
}
