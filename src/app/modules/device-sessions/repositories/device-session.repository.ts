import {forwardRef, Inject, Injectable, NotFoundException} from '@nestjs/common';
import {OrmRepository} from "@core/module/database/util/orm.repository";
import {DeviceSessionFactory} from "@app/modules/device-sessions/factories/device-session.factory";
import {PermissionsService} from "@app/auth/services/permissions.service";
import {DeviceSessionEntity} from "@app/modules/device-sessions/entities/device-session.entity";
import {DeviceInfoDto} from "@app/modules/device-sessions/dtos/registrar-dispositivo.dto";
import * as crypto from 'crypto';




@Injectable()
export default class DeviceSessionRepository extends OrmRepository {
    constructor(
        private readonly deviceSessionFactory: DeviceSessionFactory,
        @Inject(forwardRef(() => PermissionsService))
        private readonly permissionsService: PermissionsService,
    ) {
        super();
    }

    async findByDeviceId(deviceId: string): Promise<DeviceSessionEntity | null> {
        return this.findOneTransacitioned<DeviceSessionEntity>(DeviceSessionEntity, {
            where: {deviceId},
        })
    }

    async findAllByUsuario(usuarioId: number, ativo?: boolean): Promise<DeviceSessionEntity[]> {
        const where: any = {usuarioId};

        if (ativo !== undefined) {
            where.ativo = ativo;
        }

        return this.findAllTransacitioned<DeviceSessionEntity>(DeviceSessionEntity, {
            where,
            order: {ultimoAcesso: 'DESC'},
        });
    }

    async registrarDispositivo(
        usuarioId: number,
        deviceInfo: DeviceInfoDto,
    ): Promise<DeviceSessionEntity> {
        const deviceId = deviceInfo.deviceId || crypto.randomBytes(16).toString('hex');

        const entity = new DeviceSessionEntity();
        entity.deviceId = deviceId;
        entity.deviceName = deviceInfo.deviceName;
        entity.plataforma = deviceInfo.plataforma;
        entity.ultimoAcesso = await this.dataHoraAtual();
        entity.ativo = true;
        entity.usuarioId = usuarioId;
        entity.userAgent = deviceInfo.userAgent;
        entity.os = deviceInfo.os;
        entity.browser = deviceInfo.browser;
        entity.deviceType = deviceInfo.deviceType;
        entity.language = deviceInfo.language;
        entity.screenSize = deviceInfo.screen;

        await this.insertTransacitioned<DeviceSessionEntity>(DeviceSessionEntity, entity)
        return entity
    }

    async atualizarUltimoAcesso(deviceId: string): Promise<void> {
        const dataHoje = await this.dataHoraAtual()
        const entity = await this.findOneTransacitioned<DeviceSessionEntity>(DeviceSessionEntity, {
            where: {deviceId},
        });

        if (!entity) {
            throw new NotFoundException('Dispositivo não encontrado');
        }

        entity.ultimoAcesso = dataHoje;
        await this.saveTransacitioned(DeviceSessionEntity, entity);
    }

    async revogarDispositivo(usuarioId: number, deviceId: string): Promise<void> {
        const entity = await this.findOneTransacitioned<DeviceSessionEntity>(DeviceSessionEntity,{
            where: {deviceId, usuarioId},
        });

        if (!entity) {
            throw new NotFoundException('Dispositivo não encontrado');
        }
        entity.ativo = false;
        entity.dataDesativacao = await this.dataHoraAtual()
        await this.saveTransacitioned(DeviceSessionEntity, entity);

        await this.permissionsService.invalidateDeviceStatusCache(deviceId);
    }

    async isDispositivoAtivo(deviceId: string): Promise<boolean> {
        const entity = await this.findOneTransacitioned<DeviceSessionEntity>(DeviceSessionEntity,{
            where: {deviceId},
        });

        if (!entity) {
            return false;
        }
        return entity.ativo;
    }

    private async dataHoraAtual(): Promise<Date> {
        return (await this.getDataHoraAtual()).toDate();
    }
}
