import {CacheModule} from "@core/module/cache/cache.module";
import {DatabaseModule} from "@core/module/database/database.module";
import {EnvironmentModule} from "@core/module/enviroment/environment.module";
import {ErrosModule} from "@core/module/erros/erros.module";
import {EmailModule} from "@core/module/mailer/mailer.module";
import {WsModule} from "@core/module/ws/ws.module";
import {Module} from '@nestjs/common';

@Module({
    imports: [
        EnvironmentModule,
        EmailModule,
        WsModule,
        ErrosModule,
        CacheModule,
        DatabaseModule,
    ],
    exports: [
        EnvironmentModule,
        EmailModule,
        WsModule,
        ErrosModule,
        CacheModule,
        DatabaseModule,
    ]
})
export class ModulesModule {
}
