import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EventoForm } from '../components/EventoForm.jsx';
import { api, obterMensagemErro } from '../services/api.js';

export function CriarEvento() {
  const navigate = useNavigate();
  const [erro, setErro] = useState('');

  async function criar(dados) {
    setErro('');

    try {
      await api.post('/eventos', dados);
      navigate('/admin');
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  return (
    <section className="pagina estreita">
      <p className="etiqueta">Administração</p>
      <h1>Criar evento</h1>
      {erro && <div className="alerta">{erro}</div>}
      <EventoForm aoSubmeter={criar} textoBotao="Criar evento" />
    </section>
  );
}
