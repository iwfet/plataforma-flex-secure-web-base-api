import {BaseError} from "@core/util/errors/BaseError";

export default class WsError extends BaseError {
  constructor(
    failedReason: string,
    message?: string,
    name?: string
  ) {
    super(
      message || 'Ocorreu um erro ao consumir Web Service',
      name || WsError.name,
      failedReason,
    );
  }
}
