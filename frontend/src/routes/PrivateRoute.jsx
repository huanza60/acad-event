import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function PrivateRoute({ admin = false }) {
  const { carregando, autenticado, administrador } = useAuth();

  if (carregando) {
    return <div className="estado">A carregar sessão...</div>;
  }

  if (!autenticado) {
    return <Navigate to="/login" replace />;
  }

  if (admin && !administrador) {
    return <Navigate to="/eventos" replace />;
  }

  return <Outlet />;
}
