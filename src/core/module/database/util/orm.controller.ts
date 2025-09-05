import {OrmUtil} from "@core/module/database/orm.util";
import { Inject } from '@nestjs/common';


export abstract class OrmController {
  @Inject()
  protected readonly ormUtil: OrmUtil;

  public async withTransaction<T>(action: () => Promise<T>): Promise<T> {
    return await this.ormUtil.withTransaction(action);
  }

  public async getDataHoraAtual() {
    return await this.ormUtil.getDataHoraAtual();
  }
}
