import resultOrBaseError from "@app/util/resultOrBaseError";
import {OrmUtil} from "@core/module/database/orm.util";
import {ErrosService} from "@core/module/erros/erros.service";
import getMoment from "@core/util/date/getMoment";
import {AppLogger} from "@core/util/logger/logger.service";
import {Injectable} from "@nestjs/common";
import {Cron, CronExpression} from "@nestjs/schedule";
import {InjectEntityManager} from "@nestjs/typeorm";
import {DataSource, EntityManager} from "typeorm";


@Injectable()
export default class TasksService {
  private readonly appLogger = new AppLogger(TasksService.name);

  constructor(
    private readonly ormUtil: OrmUtil,
    private readonly errosService: ErrosService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_6PM)
  async limparClientesAntigos() {
      await this.ormUtil.withTransaction(async () => {
      const dataMinima = getMoment().subtract(2, 'months').format('YYYY-MM-DD');


      // const res = await em.getRepository(ClienteEntity).delete({
      //   dataCriacao: LessThan(dataMinima),
      // });

      // this.appLogger.verbose(
      //   `Exclusão de clientes concluida: Data mínima ${
      //     dataMinima
      //   } -> ${res.affected || 0} Cliente(s) removidos`,
      // );
    });
  }

  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_NOON)
  async enviarRelatorioConsultasMensal() {
    const { error } = await resultOrBaseError(async () => {

      this.appLogger.verbose(`Relatório enviado com sucesso`);
    }, 'Erro ao gerar relatório');

    if (error) {
      await this.errosService.emitError(error);
      return;
    }
  }
}
