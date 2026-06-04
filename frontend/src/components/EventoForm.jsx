import { Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

const inicial = {
  titulo: '',
  descricao: '',
  categoria: 'seminario',
  local: '',
  data_inicio: '',
  data_fim: '',
  capacidade: 50,
  oradores: [],
  sessoes: []
};

function paraInputData(valor) {
  if (!valor) return '';
  return new Date(valor).toISOString().slice(0, 16);
}

export function EventoForm({ evento, aoSubmeter, textoBotao = 'Guardar' }) {
  const [dados, setDados] = useState(inicial);

  useEffect(() => {
    if (evento) {
      setDados({
        titulo: evento.titulo || '',
        descricao: evento.descricao || '',
        categoria: evento.categoria || 'seminario',
        local: evento.local || '',
        data_inicio: paraInputData(evento.data_inicio),
        data_fim: paraInputData(evento.data_fim),
        capacidade: evento.capacidade || 50,
        oradores: evento.oradores || [],
        sessoes: (evento.sessoes || []).map((sessao) => ({
          ...sessao,
          inicio: paraInputData(sessao.inicio),
          fim: paraInputData(sessao.fim)
        }))
      });
    }
  }, [evento]);

  function actualizar(campo, valor) {
    setDados((actuais) => ({ ...actuais, [campo]: valor }));
  }

  function submeter(eventoSubmit) {
    eventoSubmit.preventDefault();
    aoSubmeter({
      ...dados,
      sessoes: dados.sessoes.map((sessao) => ({
        ...sessao,
        inicio: new Date(sessao.inicio).toISOString(),
        fim: new Date(sessao.fim).toISOString()
      })),
      capacidade: Number(dados.capacidade),
      data_inicio: new Date(dados.data_inicio).toISOString(),
      data_fim: new Date(dados.data_fim).toISOString()
    });
  }

  function adicionarOrador() {
    setDados((actuais) => ({
      ...actuais,
      oradores: [...actuais.oradores, { nome: '', titulo: '', bio: '', email: '' }]
    }));
  }

  function actualizarOrador(indice, campo, valor) {
    setDados((actuais) => ({
      ...actuais,
      oradores: actuais.oradores.map((orador, posicao) =>
        posicao === indice ? { ...orador, [campo]: valor } : orador
      )
    }));
  }

  function removerOrador(indice) {
    setDados((actuais) => ({
      ...actuais,
      oradores: actuais.oradores.filter((_, posicao) => posicao !== indice)
    }));
  }

  function adicionarSessao() {
    setDados((actuais) => ({
      ...actuais,
      sessoes: [...actuais.sessoes, { titulo: '', descricao: '', inicio: '', fim: '', sala: '', orador_nome: '' }]
    }));
  }

  function actualizarSessao(indice, campo, valor) {
    setDados((actuais) => ({
      ...actuais,
      sessoes: actuais.sessoes.map((sessao, posicao) =>
        posicao === indice ? { ...sessao, [campo]: valor } : sessao
      )
    }));
  }

  function removerSessao(indice) {
    setDados((actuais) => ({
      ...actuais,
      sessoes: actuais.sessoes.filter((_, posicao) => posicao !== indice)
    }));
  }

  return (
    <form className="formulario" onSubmit={submeter}>
      <label>
        Título
        <input value={dados.titulo} onChange={(e) => actualizar('titulo', e.target.value)} required minLength={3} />
      </label>
      <label>
        Descrição
        <textarea value={dados.descricao} onChange={(e) => actualizar('descricao', e.target.value)} required minLength={10} rows={5} />
      </label>
      <label>
        Categoria
        <select value={dados.categoria} onChange={(e) => actualizar('categoria', e.target.value)}>
          <option value="seminario">Seminário</option>
          <option value="palestra">Palestra</option>
          <option value="workshop">Workshop</option>
          <option value="conferencia">Conferência</option>
          <option value="outro">Outro</option>
        </select>
      </label>
      <div className="grelha dois">
        <label>
          Local
          <input value={dados.local} onChange={(e) => actualizar('local', e.target.value)} required />
        </label>
        <label>
          Capacidade
          <input type="number" min="1" value={dados.capacidade} onChange={(e) => actualizar('capacidade', e.target.value)} required />
        </label>
      </div>
      <div className="grelha dois">
        <label>
          Data de início
          <input type="datetime-local" value={dados.data_inicio} onChange={(e) => actualizar('data_inicio', e.target.value)} required />
        </label>
        <label>
          Data de fim
          <input type="datetime-local" value={dados.data_fim} onChange={(e) => actualizar('data_fim', e.target.value)} required />
        </label>
      </div>
      <section className="subformulario">
        <div className="subformulario-cabecalho">
          <h2>Oradores</h2>
          <button className="botao fantasma compacto" type="button" onClick={adicionarOrador}>
            <Plus size={18} /> Adicionar
          </button>
        </div>
        {dados.oradores.length === 0 && <p className="texto-apoio">Nenhum orador adicionado.</p>}
        {dados.oradores.map((orador, indice) => (
          <div className="orador-form" key={indice}>
            <div className="grelha dois">
              <label>
                Nome
                <input value={orador.nome} onChange={(e) => actualizarOrador(indice, 'nome', e.target.value)} />
              </label>
              <label>
                Título ou função
                <input value={orador.titulo || ''} onChange={(e) => actualizarOrador(indice, 'titulo', e.target.value)} />
              </label>
            </div>
            <label>
              Email
              <input type="email" value={orador.email || ''} onChange={(e) => actualizarOrador(indice, 'email', e.target.value)} />
            </label>
            <label>
              Bio curta
              <textarea value={orador.bio || ''} onChange={(e) => actualizarOrador(indice, 'bio', e.target.value)} rows={3} />
            </label>
            <button className="botao perigo-suave compacto" type="button" onClick={() => removerOrador(indice)}>
              <Trash2 size={18} /> Remover orador
            </button>
          </div>
        ))}
      </section>
      <section className="subformulario">
        <div className="subformulario-cabecalho">
          <h2>Agenda</h2>
          <button className="botao fantasma compacto" type="button" onClick={adicionarSessao}>
            <Plus size={18} /> Adicionar
          </button>
        </div>
        {dados.sessoes.length === 0 && <p className="texto-apoio">Nenhuma sessão adicionada.</p>}
        {dados.sessoes.map((sessao, indice) => (
          <div className="orador-form" key={indice}>
            <label>
              Título da sessão
              <input value={sessao.titulo} onChange={(e) => actualizarSessao(indice, 'titulo', e.target.value)} />
            </label>
            <div className="grelha dois">
              <label>
                Início
                <input type="datetime-local" value={sessao.inicio} onChange={(e) => actualizarSessao(indice, 'inicio', e.target.value)} />
              </label>
              <label>
                Fim
                <input type="datetime-local" value={sessao.fim} onChange={(e) => actualizarSessao(indice, 'fim', e.target.value)} />
              </label>
            </div>
            <div className="grelha dois">
              <label>
                Sala ou espaço
                <input value={sessao.sala || ''} onChange={(e) => actualizarSessao(indice, 'sala', e.target.value)} />
              </label>
              <label>
                Orador
                <input value={sessao.orador_nome || ''} onChange={(e) => actualizarSessao(indice, 'orador_nome', e.target.value)} />
              </label>
            </div>
            <label>
              Descrição
              <textarea value={sessao.descricao || ''} onChange={(e) => actualizarSessao(indice, 'descricao', e.target.value)} rows={3} />
            </label>
            <button className="botao perigo-suave compacto" type="button" onClick={() => removerSessao(indice)}>
              <Trash2 size={18} /> Remover sessão
            </button>
          </div>
        ))}
      </section>
      <button className="botao primario" type="submit">
        <Save size={18} /> {textoBotao}
      </button>
    </form>
  );
}
