import {BaseError} from "@core/util/errors/BaseError";
import getBaseError from "@core/util/errors/getBaseError";

interface Result<T> {
  result?: T;
  error?: BaseError;
}

/**
 * Executa uma operação e retorna seu resultado ou
 * um {@link BaseError} se ocorrer alguma exceção.
 */
export default async function resultOrBaseError<T>(
  action: () => T | Promise<T>,
  errorMessage?: string,
): Promise<Result<T>> {
  try {
    const result = await action();

    return { result } as Result<T>;
  } catch (err) {
    return { error: getBaseError(err, errorMessage) };
  }
}
