import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {AppLogger} from "@core/util/logger/logger.service";
import {AppMailerService} from "@core/module/mailer/app-mailer.service";
import {ErrosService} from "@core/module/erros/erros.service";
import {BaseError} from "@core/util/errors/BaseError";
import {IS_DEVELOPMENT} from "@core/module/enviroment/environment.module";

@Injectable()
export default class ErrosListener {
  private readonly logger: AppLogger;

  constructor(private readonly mailer: AppMailerService) {
    this.logger = new AppLogger(ErrosListener.name);
  }

  @OnEvent(ErrosService.EVENT_EMIT_ERROR, { async: true })
  private async sendMailErro(data: BaseError): Promise<void> {
    if (IS_DEVELOPMENT) {
      this.logger.error(data);
      return;
    }

    try {
      await this.mailer.sendMailError(data);
    } catch (error) {
      this.logger.error(`Ocorreu um erro no envio de email: ${error}`);
      this.logger.error(data);
    }
  }
}
