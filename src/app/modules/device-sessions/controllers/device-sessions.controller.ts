import {Controller, Delete, Get, Param, Request, UseGuards} from '@nestjs/common';
import {JwtAuthGuard} from "@app/auth/guards/jwt-auth.guard";
import {DeviceSessionService} from "@app/modules/device-sessions/services/device-session.service";
import {OrmController} from "@core/module/database/util/orm.controller";


@Controller('device-sessions')
@UseGuards(JwtAuthGuard)
export class DeviceSessionsController extends OrmController{
    constructor(private readonly deviceSessionsService: DeviceSessionService) {
        super()
    }

    @Delete(':deviceId')
    async revogarDispositivo(@Request() req, @Param('deviceId') deviceId: string) {
        return this.withTransaction(()=> this.deviceSessionsService.revogarDispositivo(req.user.id, deviceId));
    }

    @Get()
    async listarDispositivosAtivos(@Request() req) {
        return this.withTransaction(()=> this.deviceSessionsService.listarDispositivosAtivos(req.user.id));
    }

    @Get('all')
    async listarTodosDispositivos(@Request() req) {
        return this.withTransaction(()=> this.deviceSessionsService.listarTodosDispositivos(req.user.id));
    }

}
