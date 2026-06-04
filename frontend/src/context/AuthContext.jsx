import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [utilizador, setUtilizador] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarPerfil() {
      const token = localStorage.getItem('acad_event_token');

      if (!token) {
        setCarregando(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/perfil');
        setUtilizador(data.utilizador);
      } catch {
        localStorage.removeItem('acad_event_token');
      } finally {
        setCarregando(false);
      }
    }

    carregarPerfil();
  }, []);

  async function login(credenciais) {
    const { data } = await api.post('/auth/login', credenciais);
    localStorage.setItem('acad_event_token', data.token);
    setUtilizador(data.utilizador);
  }

  async function registo(dados) {
    const { data } = await api.post('/auth/registo', dados);
    localStorage.setItem('acad_event_token', data.token);
    setUtilizador(data.utilizador);
  }

  function actualizarUtilizador(novoUtilizador) {
    setUtilizador(novoUtilizador);
  }

  function terminarSessao() {
    localStorage.removeItem('acad_event_token');
    setUtilizador(null);
  }

  const valor = useMemo(
    () => ({
      utilizador,
      carregando,
      autenticado: Boolean(utilizador),
      administrador: utilizador?.perfil === 'administrador',
      login,
      registo,
      actualizarUtilizador,
      terminarSessao
    }),
    [utilizador, carregando]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
