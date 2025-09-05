import {BaseError} from "@core/util/errors/BaseError";

export class ParseError extends BaseError {
  constructor(
    readonly originObject: any,
    targetType: any,
    failedReason: string,
  ) {
    super(
      `Falha ao converter ${originObject.constructor.name} para ${targetType}`,
      ParseError.name,
      failedReason,
    );
  }
}
