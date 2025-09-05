import {
    CallHandler,
    ExecutionContext,
    HttpException,
    Injectable,
    InternalServerErrorException,
    NestInterceptor
} from "@nestjs/common";
import {ErrosService} from "@core/module/erros/erros.service";
import {catchError, Observable, throwError} from "rxjs";
import getBaseError from "@core/util/errors/getBaseError";


@Injectable()
export default class ErrorsInterceptor implements NestInterceptor {
  constructor(private readonly errosService: ErrosService) {}

  intercept(_: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      catchError((error) => {
        if (error instanceof HttpException) {
          return throwError(() => error);
        }

        const baseError = getBaseError(error);

        this.errosService.emitError(baseError);

        return throwError(
          () => new InternalServerErrorException({ ...baseError }),
        );
      }),
    );
  }
}
