import {Module} from "@nestjs/common";
import {APP_INTERCEPTOR} from "@nestjs/core";
import ErrorsInterceptor from "@app/modules/errors/errors.interceptor";


@Module({
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ErrorsInterceptor,
    },
  ],
})
export class ErrorsModule {}
