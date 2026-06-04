import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api, obterMensagemErro } from '../services/api.js';
import { formatarData } from '../services/formatar.js';

export function Perfil() {
  const { utilizador, actualizarUtilizador } = useAuth();
  const [dados, setDados] = useState({ nome: '', email: '' });
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    if (utilizador) {
      setDados({ nome: utilizador.nome, email: utilizador.email });
    }
  }, [utilizador]);

  async function submeter(evento) {
    evento.preventDefault();
    setErro('');
    setMensagem('');

    try {
      const { data } = await api.put('/auth/perfil', dados);
      actualizarUtilizador(data.utilizador);
      setMensagem('Perfil actualizado com sucesso.');
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  return (
    <section className="pagina estreita">
      <p className="etiqueta">Conta</p>
      <h1>Perfil</h1>
      <form className="formulario" onSubmit={submeter}>
        {erro && <div className="alerta">{erro}</div>}
        {mensagem && <div className="sucesso">{mensagem}</div>}
        <label>
          Nome completo
          <input value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} required />
        </label>
        <label>
          Email
          <input type="email" value={dados.email} onChange={(e) => setDados({ ...dados, email: e.target.value })} required />
        </label>
        <div className="perfil-resumo">
          <span>Perfil</span>
          <strong>{utilizador?.perfil}</strong>
          <span>Criado em</span>
          <strong>{formatarData(utilizador?.criado_em)}</strong>
        </div>
        <button className="botao primario" type="submit">
          <Save size={18} /> Guardar alterações
        </button>
      </form>
    </section>
  );
}
