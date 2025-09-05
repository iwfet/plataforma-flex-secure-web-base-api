import { BaseError } from '@core/util/errors/BaseError';

export default class DatabaseError extends BaseError {
  constructor(message: string, failedReason: string) {
    super(DatabaseError.name, message, failedReason);
  }
}
