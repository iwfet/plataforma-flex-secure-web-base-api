import {forwardRef, Module} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {DeviceSessionEntity} from "@app/modules/device-sessions/entities/device-session.entity";
import {RefreshTokensModule} from "@app/modules/refresh-tokens/refresh-tokens.module";
import {AuthModule} from "@app/auth/auth.module";
import {DeviceSessionsController} from "@app/modules/device-sessions/controllers/device-sessions.controller";
import {DeviceSessionService} from "@app/modules/device-sessions/services/device-session.service";
import {DeviceSessionFactory} from "@app/modules/device-sessions/factories/device-session.factory";
import DeviceSessionRepository from "@app/modules/device-sessions/repositories/device-session.repository";


@Module({
    imports: [
        TypeOrmModule.forFeature([DeviceSessionEntity]),
        RefreshTokensModule,
        forwardRef(() => AuthModule),
    ],
    controllers: [DeviceSessionsController],
    providers: [DeviceSessionService, DeviceSessionFactory, DeviceSessionRepository],
    exports: [DeviceSessionService, DeviceSessionRepository],
})
export class DeviceSessionsModule {}
