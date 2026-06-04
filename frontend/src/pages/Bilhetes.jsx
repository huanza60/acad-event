import { Award, Ban, Download, Ticket } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api, obterMensagemErro } from '../services/api.js';
import { descarregarBilhetePdf } from '../services/bilhetePdf.js';
import { descarregarCertificadoPdf } from '../services/certificadoPdf.js';
import { labelEstado } from '../services/estados.js';
import { formatarData } from '../services/formatar.js';

export function Bilhetes() {
  const { utilizador } = useAuth();
  const [inscricoes, setInscricoes] = useState([]);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      try {
        const { data } = await api.get('/inscricoes/minhas');
        setInscricoes(data.inscricoes);
      } catch (e) {
        setErro(obterMensagemErro(e));
      } finally {
        setCarregando(false);
      }
    }

    carregar();
  }, []);

  async function cancelar(inscricaoId) {
    const confirmado = window.confirm('Confirma o cancelamento desta inscrição?');
    if (!confirmado) return;

    setErro('');
    setMensagem('');

    try {
      const { data } = await api.patch(`/inscricoes/${inscricaoId}/cancelar`);
      setInscricoes((actuais) =>
        actuais.map((inscricao) =>
          inscricao.id === inscricaoId ? { ...inscricao, estado: data.inscricao.estado } : inscricao
        )
      );
      setMensagem('Inscrição cancelada com sucesso.');
    } catch (e) {
      setErro(obterMensagemErro(e));
    }
  }

  return (
    <section className="pagina">
      <p className="etiqueta">Área pessoal</p>
      <h1>Meus bilhetes</h1>
      {erro && <div className="alerta">{erro}</div>}
      {mensagem && <div className="sucesso">{mensagem}</div>}
      {carregando && <div className="estado">A carregar bilhetes...</div>}
      {!carregando && inscricoes.length === 0 && <div className="estado">Ainda não existem bilhetes associados à sua conta.</div>}
      <div className="grelha bilhetes">
        {inscricoes.map((inscricao) => (
          <article className="bilhete" key={inscricao.id}>
            <div className="bilhete-icone">
              <Ticket size={26} />
            </div>
            <div className="bilhete-dados">
              <p className={`etiqueta estado-texto estado-${inscricao.estado}`}>{labelEstado(inscricao.estado)}</p>
              <h3>{inscricao.eventos?.titulo}</h3>
              <p>{inscricao.eventos?.local} · {formatarData(inscricao.eventos?.data_inicio)}</p>
              <strong>{inscricao.codigo_bilhete}</strong>
            </div>
            <div className="qr-bilhete" aria-label={`QR Code do bilhete ${inscricao.codigo_bilhete}`}>
              <QRCodeSVG value={inscricao.codigo_bilhete} size={116} level="M" includeMargin />
            </div>
            <button className="botao secundario bilhete-accao" type="button" onClick={() => descarregarBilhetePdf(inscricao, utilizador)}>
              <Download size={18} /> Descarregar PDF
            </button>
            {inscricao.estado === 'presente' && (
              <button className="botao primario bilhete-accao" type="button" onClick={() => descarregarCertificadoPdf(inscricao, utilizador)}>
                <Award size={18} /> Certificado
              </button>
            )}
            {inscricao.estado === 'activo' && (
              <button className="botao perigo-suave bilhete-accao" type="button" onClick={() => cancelar(inscricao.id)}>
                <Ban size={18} /> Cancelar inscrição
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
