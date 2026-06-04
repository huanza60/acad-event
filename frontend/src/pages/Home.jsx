import { ArrowRight, BarChart3, CalendarCheck, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Home() {
  return (
    <section className="hero">
      <div className="hero-conteudo">
        <p className="etiqueta">Portal de Eventos Académicos</p>
        <h1>AcadEvent</h1>
        <p>
          Gestão de eventos académicos, inscrições e bilhetes digitais num fluxo simples para estudantes e administradores.
        </p>
        <div className="accoes">
          <Link className="botao primario" to="/eventos">
            Ver eventos <ArrowRight size={18} />
          </Link>
          <Link className="botao secundario" to="/registo">
            Criar conta
          </Link>
        </div>
      </div>
      <div className="painel-hero">
        <div className="indicador">
          <CalendarCheck size={24} />
          <span>Eventos activos</span>
          <strong>Agenda</strong>
        </div>
        <div className="indicador">
          <Ticket size={24} />
          <span>Bilhetes digitais</span>
          <strong>Código único</strong>
        </div>
        <div className="indicador">
          <BarChart3 size={24} />
          <span>Administração</span>
          <strong>Estatísticas</strong>
        </div>
      </div>
    </section>
  );
}
