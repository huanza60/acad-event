import { RefreshCw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { EventoCard } from '../components/EventoCard.jsx';
import { api, obterMensagemErro } from '../services/api.js';

export function Eventos() {
  const [eventos, setEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [pesquisa, setPesquisa] = useState('');
  const [periodo, setPeriodo] = useState('todos');
  const [ordem, setOrdem] = useState('proximos');
  const [categoria, setCategoria] = useState('todas');

  async function carregar() {
    setCarregando(true);
    setErro('');

    try {
      const { data } = await api.get('/eventos');
      setEventos(data.eventos);
    } catch (e) {
      setErro(obterMensagemErro(e));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const eventosFiltrados = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();
    const agora = new Date();

    return eventos
      .filter((evento) => {
        const texto = `${evento.titulo} ${evento.descricao} ${evento.local}`.toLowerCase();
        const inicio = new Date(evento.data_inicio);
        const fim = new Date(evento.data_fim);
        const correspondePesquisa = !termo || texto.includes(termo);
        const correspondeCategoria = categoria === 'todas' || evento.categoria === categoria;
        const correspondePeriodo =
          periodo === 'todos' ||
          (periodo === 'proximos' && fim >= agora) ||
          (periodo === 'decorridos' && fim < agora) ||
          (periodo === 'hoje' && inicio.toDateString() === agora.toDateString());

        return correspondePesquisa && correspondeCategoria && correspondePeriodo;
      })
      .sort((a, b) => {
        const dataA = new Date(a.data_inicio).getTime();
        const dataB = new Date(b.data_inicio).getTime();
        return ordem === 'recentes' ? dataB - dataA : dataA - dataB;
      });
  }, [categoria, eventos, ordem, periodo, pesquisa]);

  return (
    <section className="pagina">
      <div className="cabecalho-pagina">
        <div>
          <p className="etiqueta">Agenda</p>
          <h1>Eventos</h1>
        </div>
        <button className="botao fantasma" type="button" onClick={carregar}>
          <RefreshCw size={18} /> Actualizar
        </button>
      </div>

      {erro && <div className="alerta">{erro}</div>}

      <div className="filtros-eventos">
        <label className="campo-pesquisa">
          <Search size={18} />
          <input
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            placeholder="Pesquisar por título, descrição ou local"
          />
        </label>
        <label>
          Categoria
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="todas">Todas</option>
            <option value="seminario">Seminário</option>
            <option value="palestra">Palestra</option>
            <option value="workshop">Workshop</option>
            <option value="conferencia">Conferência</option>
            <option value="outro">Outro</option>
          </select>
        </label>
        <label>
          Período
          <select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
            <option value="todos">Todos</option>
            <option value="proximos">Próximos</option>
            <option value="hoje">Hoje</option>
            <option value="decorridos">Decorridos</option>
          </select>
        </label>
        <label>
          Ordem
          <select value={ordem} onChange={(e) => setOrdem(e.target.value)}>
            <option value="proximos">Data crescente</option>
            <option value="recentes">Data decrescente</option>
          </select>
        </label>
      </div>

      {carregando && <div className="estado">A carregar eventos...</div>}
      {!carregando && eventos.length === 0 && <div className="estado">Ainda não há eventos publicados.</div>}
      {!carregando && eventos.length > 0 && eventosFiltrados.length === 0 && (
        <div className="estado">Nenhum evento corresponde aos filtros escolhidos.</div>
      )}

      <div className="grelha eventos">
        {eventosFiltrados.map((evento) => (
          <EventoCard key={evento.id} evento={evento} />
        ))}
      </div>
    </section>
  );
}
