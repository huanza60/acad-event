import { LogIn } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { obterMensagemErro } from '../services/api.js';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [erro, setErro] = useState('');
  const [dados, setDados] = useState({ email: '', palavra_passe: '' });

  async function submeter(evento) {
    evento.preventDefault();
    setErro('');

    try {
      await login(dados);
      navigate('/eventos');
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  return (
    <section className="pagina estreita">
      <p className="etiqueta">Autenticação</p>
      <h1>Entrar</h1>
      <form className="formulario" onSubmit={submeter}>
        {erro && <div className="alerta">{erro}</div>}
        <label>
          Email
          <input type="email" value={dados.email} onChange={(e) => setDados({ ...dados, email: e.target.value })} required />
        </label>
        <label>
          Palavra-passe
          <input
            type="password"
            value={dados.palavra_passe}
            onChange={(e) => setDados({ ...dados, palavra_passe: e.target.value })}
            required
          />
        </label>
        <button className="botao primario" type="submit">
          <LogIn size={18} /> Entrar
        </button>
        <p className="texto-apoio">
          Ainda não tem conta? <Link to="/registo">Faça o registo</Link>.
        </p>
        <p className="texto-apoio">
          Esqueceu a palavra-passe? <Link to="/recuperar-palavra-passe">Recupere aqui</Link>.
        </p>
      </form>
    </section>
  );
}
