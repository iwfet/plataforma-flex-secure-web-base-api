import {ModulesModule} from "@core/module/modules.module";
import {Module} from '@nestjs/common';
import {EventEmitterModule} from '@nestjs/event-emitter';
import {ScheduleModule} from '@nestjs/schedule';

@Module({
    imports: [
        ScheduleModule.forRoot(),
        EventEmitterModule.forRoot(),
        ModulesModule,
    ],
    exports:[
        ModulesModule
    ]

})
export class CoreModule {
}

