export const estadoLabels = {
  activo: 'inscrito',
  presente: 'presente',
  ausente: 'ausente',
  cancelado: 'cancelado'
};

export function labelEstado(estado) {
  return estadoLabels[estado] || estado;
}
