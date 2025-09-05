
import { Injectable, Logger } from '@nestjs/common';
import {BaseError} from "@core/util/errors/BaseError";

@Injectable()
export class AppLogger {
  private readonly logger: Logger;

  constructor(context?: string) {
    this.logger = new Logger(context || 'VipDog');
  }

  /**
   * Formata um erro em uma mensagem de texto
   */
  private formatMessage(error: BaseError) {
    return `${error.message}\n${JSON.stringify(
      {
        name: error.name,
        failedReason: error.failedReason,
        stack: error.stack,
      },
      null,
      2,
    )}`;
  }

  error(error: BaseError | string): void {
    if (error instanceof BaseError) {
      this.logger.error(this.formatMessage(error), error.stack);
      return;
    }

    this.logger.error(error);
  }

  log(msg: any) {
    this.logger.log(msg);
  }

  warn(message: string) {
    this.logger.warn(message);
  }

  debug(message: string) {
    this.logger.debug(message);
  }

  verbose(message: string) {
    this.logger.verbose(message);
  }
}
