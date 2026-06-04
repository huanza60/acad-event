import { BarChart3, CalendarDays, Download, PieChart, Ticket, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, obterMensagemErro } from '../services/api.js';
import { descarregarCsv } from '../services/csv.js';
import { formatarData } from '../services/formatar.js';

export function Estatisticas() {
  const [estatisticas, setEstatisticas] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregar() {
      try {
        const { data } = await api.get('/admin/estatisticas');
        setEstatisticas(data.estatisticas);
      } catch (e) {
        setErro(obterMensagemErro(e));
      }
    }

    carregar();
  }, []);

  function exportarRelatorio() {
    if (!estatisticas) return;

    const linhas = [
      ['Evento', 'Data', 'Capacidade', 'Total inscrições', 'Inscritos', 'Presentes', 'Ausentes', 'Cancelados', 'Ocupação'],
      ...estatisticas.inscricoes_por_evento.map((evento) => [
        evento.titulo,
        formatarData(evento.data_inicio),
        evento.capacidade,
        evento.total_inscricoes,
        evento.activos,
        evento.presentes,
        evento.ausentes,
        evento.cancelados,
        `${evento.ocupacao}%`
      ])
    ];

    descarregarCsv('relatorio-estatisticas-acadevent.csv', linhas);
  }

  return (
    <section className="pagina">
      <div className="cabecalho-pagina">
        <div>
          <p className="etiqueta">Relatório</p>
          <h1>Estatísticas</h1>
        </div>
        <button className="botao secundario" type="button" onClick={exportarRelatorio} disabled={!estatisticas}>
          <Download size={18} /> Exportar relatório
        </button>
      </div>
      {erro && <div className="alerta">{erro}</div>}
      {!estatisticas && !erro && <div className="estado">A carregar estatísticas...</div>}
      {estatisticas && (
        <>
          <div className="grelha metricas">
            <div className="metrica"><CalendarDays size={22} /><span>Eventos</span><strong>{estatisticas.total_eventos}</strong></div>
            <div className="metrica"><Ticket size={22} /><span>Inscrições</span><strong>{estatisticas.total_inscricoes}</strong></div>
            <div className="metrica"><Users size={22} /><span>Utilizadores</span><strong>{estatisticas.total_utilizadores}</strong></div>
            <div className="metrica"><BarChart3 size={22} /><span>Capacidade total</span><strong>{estatisticas.capacidade_total}</strong></div>
            <div className="metrica"><PieChart size={22} /><span>Ocupação média</span><strong>{estatisticas.ocupacao_media}%</strong></div>
            <div className="metrica"><Ticket size={22} /><span>Inscritos activos</span><strong>{estatisticas.inscricoes_por_estado.activo}</strong></div>
          </div>
          <div className="grelha estado-metricas">
            <div className="estado-resumo estado-activo"><span>Inscritos</span><strong>{estatisticas.inscricoes_por_estado.activo}</strong></div>
            <div className="estado-resumo estado-presente"><span>Presentes</span><strong>{estatisticas.inscricoes_por_estado.presente}</strong></div>
            <div className="estado-resumo estado-ausente"><span>Ausentes</span><strong>{estatisticas.inscricoes_por_estado.ausente}</strong></div>
            <div className="estado-resumo estado-cancelado"><span>Cancelados</span><strong>{estatisticas.inscricoes_por_estado.cancelado}</strong></div>
          </div>
          <div className="tabela-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Evento</th>
                  <th>Data</th>
                  <th>Capacidade</th>
                  <th>Total</th>
                  <th>Inscritos</th>
                  <th>Presentes</th>
                  <th>Ausentes</th>
                  <th>Cancelados</th>
                  <th>Ocupação</th>
                </tr>
              </thead>
              <tbody>
                {estatisticas.inscricoes_por_evento.map((item) => (
                  <tr key={item.evento_id}>
                    <td>{item.titulo}</td>
                    <td>{formatarData(item.data_inicio)}</td>
                    <td>{item.capacidade}</td>
                    <td>{item.total_inscricoes}</td>
                    <td>{item.activos}</td>
                    <td>{item.presentes}</td>
                    <td>{item.ausentes}</td>
                    <td>{item.cancelados}</td>
                    <td>{item.ocupacao}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
