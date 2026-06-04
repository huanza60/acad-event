import { Calendar, MapPin, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatarData } from '../services/formatar.js';

const categorias = {
  seminario: 'Seminário',
  palestra: 'Palestra',
  workshop: 'Workshop',
  conferencia: 'Conferência',
  outro: 'Outro'
};

export function EventoCard({ evento }) {
  return (
    <article className="card-evento">
      <div>
        <p className="etiqueta">{categorias[evento.categoria] || 'Evento académico'}</p>
        <h3>{evento.titulo}</h3>
        <p>{evento.descricao}</p>
      </div>
      <div className="meta-lista">
        <span><MapPin size={16} /> {evento.local}</span>
        <span><Calendar size={16} /> {formatarData(evento.data_inicio)}</span>
        <span><Users size={16} /> {evento.capacidade} lugares</span>
      </div>
      <Link className="botao secundario" to={`/eventos/${evento.id}`}>
        Ver detalhes
      </Link>
    </article>
  );
}
