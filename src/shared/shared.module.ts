import { Module } from '@nestjs/common';
import {EmailModule} from "@core/module/mailer/mailer.module";
import {ErrosModule} from "@core/module/erros/erros.module";

@Module({
  imports: [EmailModule, ErrosModule],
  exports: [EmailModule, ErrosModule],
})
export class SharedModule {}
