import * as moment from 'moment-timezone';

export default function getPrimeiroDiaMesAnterior(
  format = 'YYYY-MM-DD',
): string {
  const current = moment.tz('America/Sao_Paulo');

  const mesAnterior = current.subtract(1, 'month');

  return mesAnterior.startOf('month').format(format);
}
