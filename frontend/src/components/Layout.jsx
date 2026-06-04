import { CalendarDays, CheckSquare, LogOut, Menu, ShieldCheck, Ticket, UserRound } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export function Layout() {
  const { autenticado, administrador, utilizador, terminarSessao } = useAuth();
  const [aberto, setAberto] = useState(false);

  const fechar = () => setAberto(false);

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="marca" onClick={fechar}>
          <span className="marca-simbolo">AE</span>
          <span>AcadEvent</span>
        </Link>

        <button className="icon-button menu-button" type="button" onClick={() => setAberto((valor) => !valor)} aria-label="Abrir menu">
          <Menu size={20} />
        </button>

        <nav className={aberto ? 'nav aberta' : 'nav'}>
          <NavLink to="/eventos" onClick={fechar}>
            <CalendarDays size={18} /> Eventos
          </NavLink>
          {autenticado && (
            <NavLink to="/bilhetes" onClick={fechar}>
              <Ticket size={18} /> Meus bilhetes
            </NavLink>
          )}
          {autenticado && (
            <NavLink to="/perfil" onClick={fechar}>
              <UserRound size={18} /> Perfil
            </NavLink>
          )}
          {administrador && (
            <NavLink to="/admin" onClick={fechar}>
              <ShieldCheck size={18} /> Administração
            </NavLink>
          )}
          {administrador && (
            <NavLink to="/admin/check-in" onClick={fechar}>
              <CheckSquare size={18} /> Check-in
            </NavLink>
          )}
          {!autenticado ? (
            <>
              <NavLink to="/login" onClick={fechar}>
                <UserRound size={18} /> Login
              </NavLink>
              <Link className="botao primario compacto" to="/registo" onClick={fechar}>
                Registo
              </Link>
            </>
          ) : (
            <button className="botao fantasma compacto" type="button" onClick={terminarSessao}>
              <LogOut size={18} /> Sair
            </button>
          )}
        </nav>
      </header>

      <main>
        {utilizador && (
          <div className="faixa-utilizador">
            Sessão iniciada como <strong>{utilizador.nome}</strong> ({utilizador.perfil})
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
