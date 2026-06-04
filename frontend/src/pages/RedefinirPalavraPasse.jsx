import { KeyRound } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, obterMensagemErro } from '../services/api.js';

export function RedefinirPalavraPasse() {
  const location = useLocation();
  const navigate = useNavigate();
  const token = useMemo(() => new URLSearchParams(location.search).get('token') || '', [location.search]);
  const [palavraPasse, setPalavraPasse] = useState('');
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  async function submeter(evento) {
    evento.preventDefault();
    setErro('');
    setMensagem('');

    try {
      const { data } = await api.post('/auth/redefinir-palavra-passe', {
        token,
        palavra_passe: palavraPasse
      });
      setMensagem(data.mensagem);
      setTimeout(() => navigate('/login'), 1400);
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  return (
    <section className="pagina estreita">
      <p className="etiqueta">Autenticação</p>
      <h1>Nova palavra-passe</h1>
      <form className="formulario" onSubmit={submeter}>
        {erro && <div className="alerta">{erro}</div>}
        {mensagem && <div className="sucesso">{mensagem}</div>}
        {!token && <div className="alerta">Token de recuperação em falta.</div>}
        <label>
          Nova palavra-passe
          <input
            type="password"
            minLength="6"
            value={palavraPasse}
            onChange={(e) => setPalavraPasse(e.target.value)}
            required
          />
        </label>
        <button className="botao primario" type="submit" disabled={!token}>
          <KeyRound size={18} /> Guardar nova palavra-passe
        </button>
        <p className="texto-apoio">
          <Link to="/login">Voltar ao login</Link>
        </p>
      </form>
    </section>
  );
}
