import {BaseError} from "@core/util/errors/BaseError";


/**
 * Retorna um BaseError a partir de um valor qualquer.
 * Recomendado um {@link Error} ou {@link BaseError} no parâmetro
 */
export default function getBaseError(error: any, message?: string): BaseError {
  if (error instanceof BaseError) {
    return error;
  }

  return new BaseError(
    message ?? 'Ocorreu um erro interno',
    error?.name ?? BaseError.name,
    error?.message ?? `Erro inesperado: ${error}`,
    error.stack,
  );
}
