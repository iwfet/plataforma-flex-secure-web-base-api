import * as moment from 'moment-timezone';

export default function getUltimoDiaMesAnterior(format = 'YYYY-MM-DD'): string {
  const current = moment.tz('America/Sao_Paulo');

  const mesAnterior = current.subtract(1, 'month');

  return mesAnterior.endOf('month').format(format);
}
