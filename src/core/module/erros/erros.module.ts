import { Global, Module } from '@nestjs/common';
import ErrosListener from './erros.listener';
import { ErrosService } from './erros.service';
import {EmailModule} from "@core/module/mailer/mailer.module";


@Global()
@Module({
  imports: [EmailModule],
  providers: [ErrosService, ErrosListener],
  exports: [ErrosService],
})
export class ErrosModule {}
