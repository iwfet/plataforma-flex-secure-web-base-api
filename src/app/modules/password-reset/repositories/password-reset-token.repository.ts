import {PasswordResetTokenEntity} from "@app/modules/password-reset/entities/password-reset-token.entity";
import {OrmRepository} from "@core/module/database/util/orm.repository";
import {Injectable} from '@nestjs/common';
import {Between} from 'typeorm';

@Injectable()
export default class PasswordResetTokenRepository extends OrmRepository {
    constructor() {
        super();
    }



    async create(token: string, usuarioId: number, dispositivoInfo?: string): Promise<PasswordResetTokenEntity> {
        await this.updateTransacitioned(
            PasswordResetTokenEntity,
            { usuarioId, utilizado: false },
            { utilizado: true },
        );

        const agora = (await this.getDataHoraAtual()).toDate();
        const dataExpiracao = new Date(agora);
        dataExpiracao.setHours(dataExpiracao.getHours() + 24);

        const passwordResetToken = new PasswordResetTokenEntity();
        passwordResetToken.token = token;
        passwordResetToken.dataSolicitacao = agora;
        passwordResetToken.dataExpiracao = dataExpiracao;
        passwordResetToken.utilizado = false;
        passwordResetToken.usuarioId = usuarioId;
        passwordResetToken.dispositivoInfo = dispositivoInfo;

        return this.saveTransacitioned(PasswordResetTokenEntity, passwordResetToken);
    }

    async findByToken(token: string): Promise<PasswordResetTokenEntity | null> {
        return this.findOneTransacitioned<PasswordResetTokenEntity>(PasswordResetTokenEntity, {
            where: { token, utilizado: false },
            relations: ['usuario'],
        });
    }

    async markAsUsed(token: string): Promise<void> {
        await this.updateTransacitioned(
            PasswordResetTokenEntity,
            { token },
            { utilizado: true },
        );
    }

    async listDeviceResetAttempts(usuarioId: number): Promise<PasswordResetTokenEntity[]> {
        return this.findAllTransacitioned<PasswordResetTokenEntity>(PasswordResetTokenEntity, {
            where: { usuarioId },
            select: ['id', 'dataSolicitacao', 'dispositivoInfo', 'utilizado'],
            order: { dataSolicitacao: 'DESC' },
        });
    }

    async countTokensRequestedToday(usuarioId: number, dataInicio: Date): Promise<number> {
        const dataFim = new Date(dataInicio);
        dataFim.setHours(23, 59, 59, 999);

        return this.countTransacitioned(PasswordResetTokenEntity, {
            where: {
                usuarioId,
                dataSolicitacao: Between(dataInicio, dataFim)
            }
        });
    }
}
