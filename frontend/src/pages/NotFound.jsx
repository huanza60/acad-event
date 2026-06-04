import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <section className="pagina estreita">
      <p className="etiqueta">404</p>
      <h1>Página não encontrada</h1>
      <p className="texto-apoio">O endereço indicado não corresponde a nenhuma área do AcadEvent.</p>
      <Link className="botao primario" to="/eventos">Voltar aos eventos</Link>
    </section>
  );
}
