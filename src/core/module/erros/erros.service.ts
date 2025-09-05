import { BaseError } from '@core/util/errors/BaseError';
import { Injectable } from '@nestjs/common';
import {
  EventEmitter2,
  EventEmitterReadinessWatcher,
} from '@nestjs/event-emitter';

@Injectable()
export class ErrosService {
  static readonly EVENT_EMIT_ERROR = 'erros.sendMail';

  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly eventEmitterReadinessWatcher: EventEmitterReadinessWatcher,
  ) {}

  async emitError(error: BaseError) {
    await this.eventEmitterReadinessWatcher.waitUntilReady();
    this.eventEmitter.emitAsync(ErrosService.EVENT_EMIT_ERROR, error);
  }
}
