import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';
import * as moment from 'moment-timezone';
import { Moment } from 'moment-timezone';
import { DataSource, EntityManager } from 'typeorm';
import { IsolationLevel } from 'typeorm/driver/types/IsolationLevel';

/**
 * Classe utilitária para lidar com transações e conexões no banco.
 */
@Injectable()
export class OrmUtil {
  private static readonly asyncLocalStorage = new AsyncLocalStorage<{
    em: EntityManager;
  }>();

  constructor(private readonly dataSource: DataSource) {}

  /**
   * Retorna o EntityManager do contexto atual.
   * Lança erro se não estiver dentro de uma transação iniciada com withTransaction.
   */
  public get em(): EntityManager {
    const context = OrmUtil.asyncLocalStorage.getStore();
    if (!context || !context.em) {
      throw new Error(
        'EntityManager não foi carregado! Verifique uso de ormUtil.withTransaction',
      );
    }

    return context.em;
  }

  /**
   * Executa uma função dentro de uma transação.
   * O EntityManager usado dentro da transação fica disponível no contexto pelo uso do ormUtil.em
   */
  public async withTransaction<T>(
    action: () => Promise<T>,
    isolationLevel?: IsolationLevel,
  ): Promise<T> {
    return await this.dataSource.manager.transaction(
      isolationLevel || 'READ COMMITTED',
      async (em) => {
        return await OrmUtil.asyncLocalStorage.run({ em }, action);
      },
    );
  }

  /**
   * Retorna a data e hora atual do banco.
   * Útil para garantir consistência de horário.
   */
  public async getDataHoraAtual(): Promise<Moment> {
    const [{ now }] = await this.dataSource.query(
      `SELECT TO_CHAR(NOW() AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD HH24:MI:SS.MS') AS now;`,
    );

    if (!now) throw new Error('Erro ao obter data/hora atual!');

    return moment(now);
  }
}
