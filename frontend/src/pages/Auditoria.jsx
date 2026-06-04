import { useEffect, useState } from 'react';
import { api, obterMensagemErro } from '../services/api.js';
import { formatarData } from '../services/formatar.js';

const accoes = {
  criar_evento: 'Criou evento',
  editar_evento: 'Editou evento',
  eliminar_evento: 'Eliminou evento',
  check_in: 'Validou check-in',
  alterar_estado_inscricao: 'Alterou estado',
  alterar_perfil: 'Alterou perfil',
  enviar_lembretes: 'Enviou lembretes'
};

export function Auditoria() {
  const [auditoria, setAuditoria] = useState([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregar() {
      try {
        const { data } = await api.get('/admin/auditoria');
        setAuditoria(data.auditoria);
      } catch (e) {
        setErro(obterMensagemErro(e));
      }
    }

    carregar();
  }, []);

  return (
    <section className="pagina">
      <p className="etiqueta">Administração</p>
      <h1>Auditoria</h1>
      {erro && <div className="alerta">{erro}</div>}
      <div className="tabela-wrapper">
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Administrador</th>
              <th>Acção</th>
              <th>Entidade</th>
              <th>Detalhes</th>
            </tr>
          </thead>
          <tbody>
            {auditoria.map((item) => (
              <tr key={item.id}>
                <td>{formatarData(item.criado_em)}</td>
                <td>{item.utilizadores?.nome || 'Sistema'}<br /><span className="texto-pequeno">{item.utilizadores?.email}</span></td>
                <td>{accoes[item.accao] || item.accao}</td>
                <td>{item.entidade}{item.entidade_id ? ` · ${item.entidade_id.slice(0, 8)}` : ''}</td>
                <td><code className="detalhes-json">{JSON.stringify(item.detalhes || {})}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
        {auditoria.length === 0 && !erro && <div className="estado">Ainda não há acções registadas.</div>}
      </div>
    </section>
  );
}
