import { Download, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, obterMensagemErro } from '../services/api.js';
import { descarregarCsv } from '../services/csv.js';
import { labelEstado } from '../services/estados.js';
import { formatarData } from '../services/formatar.js';

export function ParticipantesEvento() {
  const { id } = useParams();
  const [inscricoes, setInscricoes] = useState([]);
  const [evento, setEvento] = useState(null);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    async function carregar() {
      try {
        const [eventoResposta, inscricoesResposta] = await Promise.all([
          api.get(`/eventos/${id}`),
          api.get(`/inscricoes/evento/${id}`)
        ]);
        setEvento(eventoResposta.data.evento);
        setInscricoes(inscricoesResposta.data.inscricoes);
      } catch (e) {
        setErro(obterMensagemErro(e));
      }
    }

    carregar();
  }, [id]);

  async function mudarEstado(inscricaoId, estado) {
    setErro('');
    setMensagem('');

    try {
      const { data } = await api.patch(`/inscricoes/${inscricaoId}/estado`, { estado });
      setInscricoes((actuais) =>
        actuais.map((inscricao) =>
          inscricao.id === inscricaoId ? { ...inscricao, estado: data.inscricao.estado } : inscricao
        )
      );
      setMensagem(`Estado actualizado para ${labelEstado(data.inscricao.estado)}.`);
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  function exportarCsv() {
    const linhas = [
      ['Nome', 'Email', 'Código do bilhete', 'Estado', 'Data da inscrição'],
      ...inscricoes.map((inscricao) => [
        inscricao.utilizadores?.nome || '',
        inscricao.utilizadores?.email || '',
        inscricao.codigo_bilhete,
        labelEstado(inscricao.estado),
        formatarData(inscricao.criado_em)
      ])
    ];

    const nomeEvento = (evento?.titulo || 'participantes')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();

    descarregarCsv(`participantes-${nomeEvento}.csv`, linhas);
  }

  async function enviarLembretes() {
    const confirmado = window.confirm('Enviar lembrete por email aos participantes inscritos e ainda activos?');
    if (!confirmado) return;

    setErro('');
    setMensagem('');

    try {
      const { data } = await api.post(`/admin/eventos/${id}/lembretes`);
      setMensagem(
        `Lembretes enviados: ${data.resultado.enviados}. Falhados: ${data.resultado.falhados}. Destinatários: ${data.resultado.total_destinatarios}.`
      );
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  return (
    <section className="pagina">
      <p className="etiqueta">Administração</p>
      <div className="cabecalho-pagina">
        <div>
          <h1>Participantes</h1>
          {evento && <p className="texto-apoio">{evento.titulo} · {formatarData(evento.data_inicio)}</p>}
        </div>
        <div className="accoes">
          <button className="botao secundario" type="button" onClick={enviarLembretes} disabled={inscricoes.length === 0}>
            <Mail size={18} /> Enviar lembrete
          </button>
          <button className="botao secundario" type="button" onClick={exportarCsv} disabled={inscricoes.length === 0}>
            <Download size={18} /> Exportar CSV
          </button>
        </div>
      </div>
      {erro && <div className="alerta">{erro}</div>}
      {mensagem && <div className="sucesso">{mensagem}</div>}
      <div className="tabela-wrapper">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Email</th>
              <th>Código do bilhete</th>
              <th>Estado</th>
              <th>Inscrição</th>
              <th>Acções</th>
            </tr>
          </thead>
          <tbody>
            {inscricoes.map((inscricao) => (
              <tr key={inscricao.id}>
                <td>{inscricao.utilizadores?.nome}</td>
                <td>{inscricao.utilizadores?.email}</td>
                <td>{inscricao.codigo_bilhete}</td>
                <td><span className={`badge-estado estado-${inscricao.estado}`}>{labelEstado(inscricao.estado)}</span></td>
                <td>{formatarData(inscricao.criado_em)}</td>
                <td>
                  <div className="accoes-tabela">
                    <button className="botao mini" type="button" onClick={() => mudarEstado(inscricao.id, 'presente')}>
                      Presente
                    </button>
                    <button className="botao mini" type="button" onClick={() => mudarEstado(inscricao.id, 'ausente')}>
                      Ausente
                    </button>
                    <button className="botao mini perigo-suave" type="button" onClick={() => mudarEstado(inscricao.id, 'cancelado')}>
                      Cancelar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {inscricoes.length === 0 && !erro && <div className="estado">Ainda não há participantes inscritos.</div>}
      </div>
    </section>
  );
}
