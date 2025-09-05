import * as moment from 'moment-timezone';

export default function getMoment(): moment.Moment {
  return moment.tz('America/Sao_Paulo');
}
