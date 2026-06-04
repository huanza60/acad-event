import { Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, obterMensagemErro } from '../services/api.js';

export function RecuperarPalavraPasse() {
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  async function submeter(evento) {
    evento.preventDefault();
    setErro('');
    setMensagem('');

    try {
      const { data } = await api.post('/auth/recuperar-palavra-passe', { email });
      setMensagem(data.mensagem);
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  return (
    <section className="pagina estreita">
      <p className="etiqueta">Autenticação</p>
      <h1>Recuperar palavra-passe</h1>
      <form className="formulario" onSubmit={submeter}>
        {erro && <div className="alerta">{erro}</div>}
        {mensagem && <div className="sucesso">{mensagem}</div>}
        <label>
          Email da conta
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <button className="botao primario" type="submit">
          <Mail size={18} /> Enviar instruções
        </button>
        <p className="texto-apoio">
          Lembrou-se? <Link to="/login">Voltar ao login</Link>.
        </p>
      </form>
    </section>
  );
}
