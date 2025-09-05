import {APP_VIEWS_PATH} from "@core/module/enviroment/environment.module";
import {AppMailerService} from "@core/module/mailer/app-mailer.service";
import { MailerModule } from '@nestjs-modules/mailer';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {join} from "path";
import {HandlebarsAdapter} from "@nestjs-modules/mailer/dist/adapters/handlebars.adapter";

@Module({
    imports: [
        MailerModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async (config: ConfigService) => ({
                transport: {
                    host: config.get('EMAIL_HOST'),
                    port: +config.get('EMAIL_PORT'),
                    secure: config.get('EMAIL_PORT') === 465, // 465 = SSL, 587 = TLS
                    auth: {
                        user: config.get('EMAIL_USER'),
                        pass: config.get('EMAIL_PASSWORD')
                    },
                    tls: {
                        rejectUnauthorized: false
                    }
                },
                defaults: {
                    from: config.get('EMAIL_REMETENTE'),
                },
                template: {
                    adapter: new HandlebarsAdapter(),
                    dir: join(APP_VIEWS_PATH, 'emails'),
                    options: {
                        strict: true,
                    },
                },
            }),

        }),
    ],
    providers: [AppMailerService],
    exports: [AppMailerService],
})
export class EmailModule {}
