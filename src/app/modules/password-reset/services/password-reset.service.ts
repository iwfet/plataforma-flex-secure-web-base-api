import {PasswordResetRequestDto} from "@app/modules/password-reset/dtos/password-reset-request.dto";
import {PasswordResetDto} from "@app/modules/password-reset/dtos/password-reset.dto";
import PasswordResetTokenRepository from "@app/modules/password-reset/repositories/password-reset-token.repository";
import RefreshTokenRepository from "@app/modules/refresh-tokens/repositories/refresh-token.repository";
import UsuarioRepository from "@app/modules/usuarios/repositories/usuario.repository";
import {AppMailerService} from "@core/module/mailer/app-mailer.service";
import {Injectable} from "@nestjs/common";
import * as crypto from 'crypto';
@Injectable()
export class PasswordResetService {
    constructor(
        private readonly passwordResetTokenRepository: PasswordResetTokenRepository,
        private readonly usuarioRepository: UsuarioRepository,
        private readonly refreshTokenRepository: RefreshTokenRepository,
        private readonly mailerService: AppMailerService,
    ) {}

    async solicitarResetSenha(resetDto: PasswordResetRequestDto) {
        const usuario = await this.usuarioRepository.findByEmailWithoutException(resetDto.email);
        if (!usuario) {
            return { message: 'Se o email estiver cadastrado, você receberá instruções para redefinir sua senha.' };
        }

        const token = this.generateRandomToken();

        await this.passwordResetTokenRepository.create(
            token,
            usuario.id,
            resetDto.dispositivoInfo,
        );

        await this.enviarEmailResetSenha(usuario.email, token, usuario.nomeUsuario);
        return { message: 'Se o email estiver cadastrado, você receberá instruções para redefinir sua senha.' };
    }

    async resetarSenha(resetDto: PasswordResetDto) {
        const passwordResetToken = await this.passwordResetTokenRepository.findByToken(resetDto.token);
        if (!passwordResetToken) {
            throw new Error('Token inválido ou expirado');
        }

        if (!passwordResetToken.isValido()) {
            throw new Error('Token expirado');
        }

        await this.usuarioRepository.atualizarUsuario(
            passwordResetToken.usuarioId,
            { senha: resetDto.novaSenha },
        );

        await this.passwordResetTokenRepository.markAsUsed(resetDto.token);

        await this.refreshTokenRepository.revokeAllUserTokens(passwordResetToken.usuarioId);

        return { message: 'Senha redefinida com sucesso' };
    }

    async verificarToken(token: string) {
        const passwordResetToken = await this.passwordResetTokenRepository.findByToken(token);

        if (!passwordResetToken) {
            return { valido: false };
        }

        return {
            valido: passwordResetToken.isValido(),
            expiraEm: passwordResetToken.dataExpiracao
        };
    }

    async listarTentativasReset(usuarioId: number) {
        const tentativas = await this.passwordResetTokenRepository.listDeviceResetAttempts(usuarioId);

        return tentativas.map(tentativa => ({
            id: tentativa.id,
            data: tentativa.dataSolicitacao,
            dispositivo: tentativa.dispositivoInfo || 'Dispositivo desconhecido',
            utilizado: tentativa.utilizado,
        }));
    }

    private generateRandomToken(): string {
        return crypto.randomBytes(32).toString('hex');
    }

    private async enviarEmailResetSenha(email: string, token: string, nomeUsuario: string) {
        await this.mailerService.sendPasswordResetEmail(email, token, nomeUsuario);
    }
}
