import {BaseError} from "@core/util/errors/BaseError";


export class SqlError extends BaseError {
  constructor(
    private readonly tableName: string,
    failedReson: string,
  ) {
    super(SqlError.name, `Ocorreu um erro ao executar SQL`, failedReson);
  }
}
