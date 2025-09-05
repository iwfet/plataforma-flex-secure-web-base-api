import * as moment from 'moment-timezone';

/**
 * Retorna a data/hora atuais no formato ISO
 */
export default function getDataHoraAtual(
  format = 'YYYY-MM-DDTHH:mm:ss',
): string {
  return moment.tz('America/Sao_Paulo').format(format);
}
