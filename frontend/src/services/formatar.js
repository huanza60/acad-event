export function formatarData(valor) {
  if (!valor) return 'Data por confirmar';

  return new Intl.DateTimeFormat('pt-MZ', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(valor));
}
