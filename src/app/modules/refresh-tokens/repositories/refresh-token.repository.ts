import { Injectable } from '@nestjs/common';
import { RefreshTokenEntity } from '../entities/refresh-token.entity';
import { OrmRepository } from '@core/module/database/util/orm.repository';

@Injectable()
export default class RefreshTokenRepository extends OrmRepository {
    constructor() {
        // O construtor é simplificado, pois as dependências são herdadas.
        super();
    }

    async create(token: string, expiraEm: Date, usuarioId: number, dispositivoInfo?: string): Promise<RefreshTokenEntity> {
        const refreshToken = new RefreshTokenEntity();
        refreshToken.token = token;
        refreshToken.expiraEm = expiraEm;
        refreshToken.revogado = false;
        refreshToken.usuarioId = usuarioId;
        refreshToken.dispositivoInfo = dispositivoInfo;

        return this.saveTransacitioned(RefreshTokenEntity, refreshToken);
    }

    async findByToken(token: string): Promise<RefreshTokenEntity | null> {
        return this.findOneTransacitioned(RefreshTokenEntity, {
            where: { token, revogado: false },
            relations: ['usuario'],
        });
    }

    async revokeToken(token: string): Promise<void> {
        await this.updateTransacitioned(
            RefreshTokenEntity,
            { token },
            { revogado: true },
        );
    }

    async revokeAllUserTokens(usuarioId: number): Promise<void> {
        await this.updateTransacitioned(
            RefreshTokenEntity,
            { usuarioId, revogado: false },
            { revogado: true },
        );
    }

    async revokeDeviceTokens(usuarioId: number, deviceId: string): Promise<void> {
        await this.updateTransacitioned(
            RefreshTokenEntity,
            { usuarioId, dispositivoInfo: deviceId, revogado: false },
            { revogado: true },
        );
    }
}