import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { EventoForm } from '../components/EventoForm.jsx';
import { api, obterMensagemErro } from '../services/api.js';

export function EditarEvento() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [evento, setEvento] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregar() {
      try {
        const { data } = await api.get(`/eventos/${id}`);
        setEvento(data.evento);
      } catch (e) {
        setErro(obterMensagemErro(e));
      }
    }

    carregar();
  }, [id]);

  async function actualizar(dados) {
    setErro('');

    try {
      await api.put(`/eventos/${id}`, dados);
      navigate('/admin');
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  return (
    <section className="pagina estreita">
      <p className="etiqueta">Administração</p>
      <h1>Editar evento</h1>
      {erro && <div className="alerta">{erro}</div>}
      {evento ? <EventoForm evento={evento} aoSubmeter={actualizar} textoBotao="Actualizar evento" /> : <div className="estado">A carregar evento...</div>}
    </section>
  );
}
