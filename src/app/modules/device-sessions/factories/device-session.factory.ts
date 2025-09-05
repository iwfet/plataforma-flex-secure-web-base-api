import { Injectable } from '@nestjs/common';
import { DeviceSession } from '../models/device-session.model';
import { DeviceSessionEntity } from '../entities/device-session.entity';

@Injectable()
export class DeviceSessionFactory {
    createFromEntity(entity: DeviceSessionEntity | null): DeviceSession | null {
        if (!entity) return null;

        const deviceSession = new DeviceSession();
        deviceSession.id = entity.id;
        deviceSession.deviceId = entity.deviceId;
        deviceSession.deviceName = entity.deviceName;
        deviceSession.plataforma = entity.plataforma;
        deviceSession.ultimoAcesso = entity.ultimoAcesso;
        deviceSession.ativo = entity.ativo;
        deviceSession.dataDesativacao = entity.dataDesativacao;

        deviceSession.userAgent = entity.userAgent;
        deviceSession.os = entity.os;
        deviceSession.browser = entity.browser;
        deviceSession.deviceType = entity.deviceType;
        deviceSession.language = entity.language;
        deviceSession.screenSize = entity.screenSize;

        return deviceSession;
    }
}
