import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { obterMensagemErro } from '../services/api.js';

export function Registo() {
  const { registo } = useAuth();
  const navigate = useNavigate();
  const [erro, setErro] = useState('');
  const [dados, setDados] = useState({
    nome: '',
    email: '',
    palavra_passe: ''
  });

  async function submeter(evento) {
    evento.preventDefault();
    setErro('');

    try {
      await registo(dados);
      navigate('/eventos');
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  return (
    <section className="pagina estreita">
      <p className="etiqueta">Nova conta</p>
      <h1>Registo</h1>
      <form className="formulario" onSubmit={submeter}>
        {erro && <div className="alerta">{erro}</div>}
        <label>
          Nome completo
          <input value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} required />
        </label>
        <label>
          Email
          <input type="email" value={dados.email} onChange={(e) => setDados({ ...dados, email: e.target.value })} required />
        </label>
        <label>
          Palavra-passe
          <input
            type="password"
            minLength="6"
            value={dados.palavra_passe}
            onChange={(e) => setDados({ ...dados, palavra_passe: e.target.value })}
            required
          />
        </label>
        <button className="botao primario" type="submit">
          <UserPlus size={18} /> Criar conta
        </button>
        <p className="texto-apoio">
          Já tem conta? <Link to="/login">Entre aqui</Link>.
        </p>
      </form>
    </section>
  );
}
