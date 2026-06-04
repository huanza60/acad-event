import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import { PrivateRoute } from './routes/PrivateRoute.jsx';
import { Home } from './pages/Home.jsx';
import { Login } from './pages/Login.jsx';
import { RecuperarPalavraPasse } from './pages/RecuperarPalavraPasse.jsx';
import { RedefinirPalavraPasse } from './pages/RedefinirPalavraPasse.jsx';
import { Registo } from './pages/Registo.jsx';
import { Eventos } from './pages/Eventos.jsx';
import { EventoDetalhes } from './pages/EventoDetalhes.jsx';
import { Bilhetes } from './pages/Bilhetes.jsx';
import { Perfil } from './pages/Perfil.jsx';
import { Admin } from './pages/Admin.jsx';
import { CriarEvento } from './pages/CriarEvento.jsx';
import { EditarEvento } from './pages/EditarEvento.jsx';
import { Estatisticas } from './pages/Estatisticas.jsx';
import { ParticipantesEvento } from './pages/ParticipantesEvento.jsx';
import { CheckIn } from './pages/CheckIn.jsx';
import { Utilizadores } from './pages/Utilizadores.jsx';
import { Auditoria } from './pages/Auditoria.jsx';
import { NotFound } from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/recuperar-palavra-passe" element={<RecuperarPalavraPasse />} />
        <Route path="/redefinir-palavra-passe" element={<RedefinirPalavraPasse />} />
        <Route path="/registo" element={<Registo />} />
        <Route path="/eventos" element={<Eventos />} />
        <Route path="/eventos/:id" element={<EventoDetalhes />} />

        <Route element={<PrivateRoute />}>
          <Route path="/bilhetes" element={<Bilhetes />} />
          <Route path="/perfil" element={<Perfil />} />
        </Route>

        <Route element={<PrivateRoute admin />}>
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/eventos/novo" element={<CriarEvento />} />
          <Route path="/admin/eventos/:id/editar" element={<EditarEvento />} />
          <Route path="/admin/eventos/:id/participantes" element={<ParticipantesEvento />} />
          <Route path="/admin/estatisticas" element={<Estatisticas />} />
          <Route path="/admin/check-in" element={<CheckIn />} />
          <Route path="/admin/utilizadores" element={<Utilizadores />} />
          <Route path="/admin/auditoria" element={<Auditoria />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
