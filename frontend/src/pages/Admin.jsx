import { BarChart3, CheckSquare, Edit, History, Plus, Trash2, UserCog, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, obterMensagemErro } from '../services/api.js';
import { formatarData } from '../services/formatar.js';

export function Admin() {
  const [eventos, setEventos] = useState([]);
  const [erro, setErro] = useState('');

  async function carregar() {
    try {
      const { data } = await api.get('/eventos');
      setEventos(data.eventos);
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function eliminar(id) {
    const confirmado = window.confirm('Confirma a eliminação deste evento?');
    if (!confirmado) return;

    try {
      await api.delete(`/eventos/${id}`);
      setEventos((actuais) => actuais.filter((evento) => evento.id !== id));
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  return (
    <section className="pagina">
      <div className="cabecalho-pagina">
        <div>
          <p className="etiqueta">Administração</p>
          <h1>Painel do administrador</h1>
        </div>
        <div className="accoes">
          <Link className="botao secundario" to="/admin/estatisticas">
            <BarChart3 size={18} /> Estatísticas
          </Link>
          <Link className="botao secundario" to="/admin/check-in">
            <CheckSquare size={18} /> Check-in
          </Link>
          <Link className="botao secundario" to="/admin/utilizadores">
            <UserCog size={18} /> Utilizadores
          </Link>
          <Link className="botao secundario" to="/admin/auditoria">
            <History size={18} /> Auditoria
          </Link>
          <Link className="botao primario" to="/admin/eventos/novo">
            <Plus size={18} /> Novo evento
          </Link>
        </div>
      </div>
      {erro && <div className="alerta">{erro}</div>}
      <div className="tabela-wrapper">
        <table>
          <thead>
            <tr>
              <th>Título</th>
              <th>Local</th>
              <th>Data</th>
              <th>Capacidade</th>
              <th>Acções</th>
            </tr>
          </thead>
          <tbody>
            {eventos.map((evento) => (
              <tr key={evento.id}>
                <td>{evento.titulo}</td>
                <td>{evento.local}</td>
                <td>{formatarData(evento.data_inicio)}</td>
                <td>{evento.capacidade}</td>
                <td className="accoes-tabela">
                  <Link className="icon-button" to={`/admin/eventos/${evento.id}/editar`} aria-label="Editar evento">
                    <Edit size={18} />
                  </Link>
                  <Link className="icon-button" to={`/admin/eventos/${evento.id}/participantes`} aria-label="Ver participantes">
                    <Users size={18} />
                  </Link>
                  <button className="icon-button perigo" type="button" onClick={() => eliminar(evento.id)} aria-label="Eliminar evento">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
