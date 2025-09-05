import {GuardsModule} from "@app/auth/guards/guards.module";
import {CoreModule} from "@core/core.module";
import {LimiterModule} from "@core/module/limiter/limiter.module";
import {Module} from '@nestjs/common';
import {ModulesModule} from './modules/modules.module';


@Module({
    imports: [LimiterModule, GuardsModule,CoreModule, ModulesModule],
})
export class AppModule {
}
