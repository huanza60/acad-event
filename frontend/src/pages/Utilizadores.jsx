import { useEffect, useState } from 'react';
import { api, obterMensagemErro } from '../services/api.js';
import { formatarData } from '../services/formatar.js';

export function Utilizadores() {
  const [utilizadores, setUtilizadores] = useState([]);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  async function carregar() {
    setErro('');

    try {
      const { data } = await api.get('/admin/utilizadores');
      setUtilizadores(data.utilizadores);
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function alterarPerfil(id, perfil) {
    setErro('');
    setMensagem('');

    try {
      const { data } = await api.patch(`/admin/utilizadores/${id}/perfil`, { perfil });
      setUtilizadores((actuais) =>
        actuais.map((utilizador) =>
          utilizador.id === id ? { ...utilizador, perfil: data.utilizador.perfil } : utilizador
        )
      );
      setMensagem(`Perfil actualizado para ${perfil}.`);
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  return (
    <section className="pagina">
      <p className="etiqueta">Administração</p>
      <h1>Utilizadores</h1>
      {erro && <div className="alerta">{erro}</div>}
      {mensagem && <div className="sucesso">{mensagem}</div>}
      <div className="tabela-wrapper">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Email</th>
              <th>Perfil</th>
              <th>Registo</th>
              <th>Alterar perfil</th>
            </tr>
          </thead>
          <tbody>
            {utilizadores.map((utilizador) => (
              <tr key={utilizador.id}>
                <td>{utilizador.nome}</td>
                <td>{utilizador.email}</td>
                <td><span className={`badge-estado estado-${utilizador.perfil === 'administrador' ? 'presente' : 'activo'}`}>{utilizador.perfil}</span></td>
                <td>{formatarData(utilizador.criado_em)}</td>
                <td>
                  <div className="accoes-tabela">
                    <button className="botao mini" type="button" onClick={() => alterarPerfil(utilizador.id, 'estudante')}>
                      Estudante
                    </button>
                    <button className="botao mini" type="button" onClick={() => alterarPerfil(utilizador.id, 'administrador')}>
                      Administrador
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
