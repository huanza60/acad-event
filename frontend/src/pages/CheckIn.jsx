import { CheckCircle2, Search, XCircle } from 'lucide-react';
import { useState } from 'react';
import { api, obterMensagemErro } from '../services/api.js';
import { labelEstado } from '../services/estados.js';
import { formatarData } from '../services/formatar.js';

export function CheckIn() {
  const [codigo, setCodigo] = useState('');
  const [inscricao, setInscricao] = useState(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function validar(evento) {
    evento.preventDefault();
    setErro('');
    setInscricao(null);
    setCarregando(true);

    try {
      const { data } = await api.post('/inscricoes/check-in/validar', {
        codigo_bilhete: codigo
      });
      setInscricao(data.inscricao);
      setCodigo('');
    } catch (e) {
      setErro(obterMensagemErro(e));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className="pagina estreita">
      <p className="etiqueta">Administração</p>
      <h1>Check-in</h1>
      <form className="formulario" onSubmit={validar}>
        {erro && (
          <div className="alerta resultado-checkin">
            <XCircle size={22} />
            <span>{erro}</span>
          </div>
        )}
        {inscricao && (
          <div className="sucesso resultado-checkin">
            <CheckCircle2 size={24} />
            <div>
              <strong>Bilhete validado com sucesso.</strong>
              <p>{inscricao.utilizadores?.nome} · {inscricao.utilizadores?.email}</p>
              <p>{inscricao.eventos?.titulo} · {inscricao.eventos?.local}</p>
              <p>{formatarData(inscricao.eventos?.data_inicio)}</p>
              <p>Estado: {labelEstado(inscricao.estado)}</p>
              <code>{inscricao.codigo_bilhete}</code>
            </div>
          </div>
        )}
        <label>
          Código do bilhete
          <input
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            placeholder="ACAD-..."
            autoFocus
            required
          />
        </label>
        <button className="botao primario" type="submit" disabled={carregando}>
          <Search size={18} /> {carregando ? 'A validar...' : 'Validar entrada'}
        </button>
      </form>
    </section>
  );
}
