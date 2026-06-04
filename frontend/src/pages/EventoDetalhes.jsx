import { Calendar, Clock3, MapPin, Mic2, Ticket, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api, obterMensagemErro } from '../services/api.js';
import { formatarData } from '../services/formatar.js';

export function EventoDetalhes() {
  const { id } = useParams();
  const { autenticado } = useAuth();
  const [evento, setEvento] = useState(null);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregar() {
      try {
        const { data } = await api.get(`/eventos/${id}`);
        setEvento(data.evento);
      } catch (e) {
        setErro(obterMensagemErro(e));
      }
    }

    carregar();
  }, [id]);

  async function inscrever() {
    setMensagem('');
    setErro('');

    try {
      await api.post(`/inscricoes/${id}`);
      setMensagem('Inscrição concluída. O bilhete já está disponível na área Meus bilhetes.');
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  if (!evento && !erro) return <div className="estado">A carregar evento...</div>;

  return (
    <section className="pagina">
      {erro && <div className="alerta">{erro}</div>}
      {mensagem && <div className="sucesso">{mensagem}</div>}
      {evento && (
        <article className="detalhes">
          <p className="etiqueta">Detalhes do evento</p>
          <h1>{evento.titulo}</h1>
          <p>{evento.descricao}</p>
          <div className="meta-lista grande">
            <span><MapPin size={18} /> {evento.local}</span>
            <span><Calendar size={18} /> {formatarData(evento.data_inicio)} até {formatarData(evento.data_fim)}</span>
            <span><Users size={18} /> {evento.capacidade} lugares disponíveis</span>
          </div>
          {evento.oradores?.length > 0 && (
            <section className="oradores-evento">
              <h2><Mic2 size={20} /> Oradores</h2>
              <div className="grelha oradores-lista">
                {evento.oradores.map((orador) => (
                  <article className="orador-card" key={orador.id}>
                    <h3>{orador.nome}</h3>
                    {orador.titulo && <p className="etiqueta">{orador.titulo}</p>}
                    {orador.bio && <p>{orador.bio}</p>}
                    {orador.email && <a href={`mailto:${orador.email}`}>{orador.email}</a>}
                  </article>
                ))}
              </div>
            </section>
          )}
          {evento.sessoes?.length > 0 && (
            <section className="agenda-evento">
              <h2><Clock3 size={20} /> Agenda</h2>
              <div className="agenda-lista">
                {[...evento.sessoes]
                  .sort((a, b) => new Date(a.inicio) - new Date(b.inicio))
                  .map((sessao) => (
                    <article className="sessao-card" key={sessao.id}>
                      <div className="sessao-hora">
                        <strong>{formatarData(sessao.inicio)}</strong>
                        <span>até {formatarData(sessao.fim)}</span>
                      </div>
                      <div>
                        <h3>{sessao.titulo}</h3>
                        {sessao.descricao && <p>{sessao.descricao}</p>}
                        <div className="meta-lista">
                          {sessao.sala && <span><MapPin size={16} /> {sessao.sala}</span>}
                          {sessao.orador_nome && <span><Mic2 size={16} /> {sessao.orador_nome}</span>}
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
            </section>
          )}
          {autenticado ? (
            <button className="botao primario" type="button" onClick={inscrever}>
              <Ticket size={18} /> Fazer inscrição
            </button>
          ) : (
            <Link className="botao primario" to="/login">
              Entrar para fazer inscrição
            </Link>
          )}
        </article>
      )}
    </section>
  );
}
