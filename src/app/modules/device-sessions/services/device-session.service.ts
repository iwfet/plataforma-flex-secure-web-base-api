import { Injectable, NotFoundException } from '@nestjs/common';
import DeviceSessionRepository from "@app/modules/device-sessions/repositories/device-session.repository";
import RefreshTokenRepository from "@app/modules/refresh-tokens/repositories/refresh-token.repository";
import {DeviceInfoDto} from "@app/modules/device-sessions/dtos/registrar-dispositivo.dto";
import {DeviceSession} from "@app/modules/device-sessions/models/device-session.model";


@Injectable()
export class DeviceSessionService {
    constructor(
        private readonly deviceSessionRepository: DeviceSessionRepository,
        private readonly refreshTokenRepository: RefreshTokenRepository,
    ) {}

    async registrarDispositivo(
        usuarioId: number,
        deviceInfo: DeviceInfoDto,
    ): Promise<DeviceSession> {
        return this.deviceSessionRepository.registrarDispositivo(
            usuarioId,
            deviceInfo,
        );
    }

    async atualizarUltimoAcesso(deviceId: string): Promise<{ success: boolean }> {
        await this.deviceSessionRepository.atualizarUltimoAcesso(deviceId);
        return { success: true };
    }

    async revogarDispositivo(usuarioId: number, deviceId: string): Promise<{ success: boolean }> {
        await this.deviceSessionRepository.revogarDispositivo(usuarioId, deviceId);
        await this.refreshTokenRepository.revokeDeviceTokens(usuarioId, deviceId);
        return { success: true };
    }

    async listarDispositivosAtivos(usuarioId: number): Promise<DeviceSession[]> {
        return this.deviceSessionRepository.findAllByUsuario(usuarioId, true);
    }

    async listarTodosDispositivos(usuarioId: number): Promise<DeviceSession[]> {
        return this.deviceSessionRepository.findAllByUsuario(usuarioId);
    }

    async verificarDispositivoAtivo(deviceId: string): Promise<{ ativo: boolean }> {
        const ativo = await this.deviceSessionRepository.isDispositivoAtivo(deviceId);
        return { ativo };
    }
}
