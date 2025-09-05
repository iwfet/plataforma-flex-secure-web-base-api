import {BadRequestException, Injectable, UnauthorizedException} from "@nestjs/common";
import UsuarioRepository from "@app/modules/usuarios/repositories/usuario.repository";
import RefreshTokenRepository from "@app/modules/refresh-tokens/repositories/refresh-token.repository";
import PasswordResetTokenRepository from "@app/modules/password-reset/repositories/password-reset-token.repository";
import {JwtService} from "@nestjs/jwt";
import {AppMailerService} from "@core/module/mailer/app-mailer.service";
import {ConfigService} from "@nestjs/config";
import {PermissionsService} from "@app/auth/services/permissions.service";
import {DeviceSessionService} from "@app/modules/device-sessions/services/device-session.service";
import {LoginDto} from "@app/auth/dtos/login.dto";
import {RegisterDto} from "@app/auth/dtos/register.dto";
import {PasswordResetRequestDto} from "@app/modules/password-reset/dtos/password-reset-request.dto";
import {PasswordResetDto} from "@app/modules/password-reset/dtos/password-reset.dto";
import {UsuarioEntity} from "@app/modules/usuarios/entities/usuario.entity";
import {JwtPayload} from "@app/auth/models/jwt-payload.interface";
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
    constructor(
        private readonly usuarioRepository: UsuarioRepository,
        private readonly refreshTokenRepository: RefreshTokenRepository,
        private readonly passwordResetTokenRepository: PasswordResetTokenRepository,
        private readonly jwtService: JwtService,
        private readonly mailerService: AppMailerService,
        private readonly configService: ConfigService,
        private readonly permissionsService: PermissionsService,
        private readonly deviceSessionService: DeviceSessionService,
    ) {
    }

    async login(loginDto: LoginDto) {
        const usuario = await this.usuarioRepository.validateUser(
            loginDto.email,
            loginDto.senha,
        );

        if (!usuario) {
            throw new UnauthorizedException('Credenciais inválidas');
        }

        if (!usuario.ativo) {
            throw new UnauthorizedException('Usuário inativo');
        }

        let deviceId: string | null = null;
        if (loginDto.deviceInfo) {
            if (loginDto.deviceInfo.deviceId) {
                const deviceSession = await this.deviceSessionService.verificarDispositivoAtivo(loginDto.deviceInfo.deviceId);
                if (deviceSession.ativo) {
                    await this.deviceSessionService.atualizarUltimoAcesso(loginDto.deviceInfo.deviceId);
                    deviceId = loginDto.deviceInfo.deviceId;
                } else {
                    const newDevice = await this.deviceSessionService.registrarDispositivo(
                        usuario.id,
                        loginDto.deviceInfo
                    );
                    deviceId = newDevice.deviceId;
                }
            } else {
                const newDevice = await this.deviceSessionService.registrarDispositivo(
                    usuario.id,
                    loginDto.deviceInfo
                );
                deviceId = newDevice.deviceId;
            }
        }

        const accessToken = await this.generateAccessToken(usuario, deviceId);
        const refreshToken = await this.generateRefreshToken(
            usuario.id,
            deviceId
        );


        const usuarioModel = await this.usuarioRepository.findByEmail(loginDto.email);
        const telasPermitidas = await this.permissionsService.getPermittedTelas(
            usuario.id,
            usuarioModel.admin
        );

        return {
            accessToken,
            refreshToken,
            user: {
                id: usuarioModel.id,
                nomeUsuario: usuarioModel.nomeUsuario,
                papel: usuarioModel.papelNome || null,
                // fotoPerfil: usuarioModel.fotoPerfil || null,
                telasPermitidas: telasPermitidas,
            },
            deviceId: deviceId,
        };
    }

    async register(registerDto: RegisterDto) {

        const existingUser = await this.usuarioRepository.findByEmailWithoutException(
            registerDto.email,
        );

        if (existingUser) {
            throw new UnauthorizedException('Email já cadastrado');
        }

        // Criar usuário
        const newUser = await this.usuarioRepository.create({
            nomeUsuario: registerDto.nomeUsuario,
            email: registerDto.email,
            senha: registerDto.senha,
            ativo: true,
            admin: false,
        });

        return {
            id: newUser.id,
            email: newUser.email,
            nomeUsuario: newUser.nomeUsuario,
        };
    }

    async refreshToken(token: string, deviceId?: string) {
        // Validar o refresh token
        const refreshTokenDoc = await this.refreshTokenRepository.findByToken(token);

        if (!refreshTokenDoc || new Date() > refreshTokenDoc.expiraEm) {
            throw new UnauthorizedException('Token inválido ou expirado');
        }

        const usuario = refreshTokenDoc.usuario;

        if (!usuario.ativo) {
            // Revogar todos os tokens do usuário inativo
            await this.refreshTokenRepository.revokeAllUserTokens(usuario.id);
            throw new UnauthorizedException('Usuário inativo');
        }
        if (deviceId) {
            await this.deviceSessionService.atualizarUltimoAcesso(deviceId);
        }

        // Gerar novos tokens
        const accessToken = await this.generateAccessToken(usuario, deviceId);
        const newRefreshToken = await this.generateRefreshToken(usuario.id, deviceId);

        // Revogar o token antigo
        await this.refreshTokenRepository.revokeToken(token);

        return {
            accessToken,
            refreshToken: newRefreshToken,
        };
    }

    async logout(token: string, usuarioId: number, deviceId: string) {
        // Revogar o refresh token
        await this.refreshTokenRepository.revokeToken(token);
        if (deviceId) {
            await this.deviceSessionService.revogarDispositivo(usuarioId, deviceId);
        }

        return {success: true};
    }

    async revogarAcessoDispositivo(usuarioId: number, deviceId: string) {
        // Revogar todos os tokens associados a este dispositivo
        await this.refreshTokenRepository.revokeDeviceTokens(usuarioId, deviceId);

        return {success: true};
    }

    async solicitarResetSenha(resetDto: PasswordResetRequestDto) {
        const message = {message: 'Se o email estiver cadastrado, você receberá instruções para redefinir sua senha.'};
        const usuario = await this.usuarioRepository.findByEmailWithoutException(resetDto.email);
        if (!usuario) {
            return message
        }

        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);  // Início do dia atual

        const solicitacoesHoje = await this.passwordResetTokenRepository.countTokensRequestedToday(usuario.id, hoje);

        // Se o usuário já solicitou 5 ou mais tokens hoje, retornar erro
        if (solicitacoesHoje >= 5) {
            throw new BadRequestException('Limite de solicitações de redefinição de senha excedido. Por favor, tente novamente amanhã.');
        }

        // Gerar token
        const token = this.generateRandomToken();

        // Criar registro do token
        await this.passwordResetTokenRepository.create(
            token,
            usuario.id,
            resetDto.dispositivoInfo,
        );

        // Enviar email com o token
        await this.enviarEmailResetSenha(usuario.email, token, usuario.nomeUsuario);

        return message
    }

    async resetarSenha(resetDto: PasswordResetDto) {
        // Buscar token válido
        const passwordResetToken = await this.passwordResetTokenRepository.findByToken(resetDto.token);

        if (!passwordResetToken) {
            throw new BadRequestException('Token inválido ou expirado');
        }

        // Verificar se o token ainda é válido
        if (!passwordResetToken.isValido()) {
            throw new BadRequestException('Token expirado');
        }

        // Atualizar senha do usuário
        await this.usuarioRepository.atualizarUsuario(
            passwordResetToken.usuarioId,
            {senha: resetDto.novaSenha},
        );

        // Marcar token como utilizado
        await this.passwordResetTokenRepository.markAsUsed(resetDto.token);

        // Revogar todos os tokens de refresh existentes
        await this.refreshTokenRepository.revokeAllUserTokens(passwordResetToken.usuarioId);

        return {message: 'Senha redefinida com sucesso'};
    }

    async verificarToken(token: string) {
        const passwordResetToken = await this.passwordResetTokenRepository.findByToken(token);

        if (!passwordResetToken) {
            return {valido: false};
        }

        return {
            valido: passwordResetToken.isValido(),
            expiraEm: passwordResetToken.dataExpiracao
        };
    }

    private async generateAccessToken(usuario: UsuarioEntity, deviceId?: string | null): Promise<string> {
        const payload: JwtPayload = {
            sub: usuario.id,
            deviceId: deviceId || undefined,
        };

        return this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_SECRET'),
            expiresIn: this.configService.get('ACCESS_TOKEN_EXPIRATION', '1m'),
        });
    }

    private async generateRefreshToken(usuarioId: number, deviceId?: string|null): Promise<string> {
        const token = this.generateRandomToken();
        const expiraEm = new Date();
        expiraEm.setDate(expiraEm.getDate() + 5);

        await this.refreshTokenRepository.create(
            token,
            expiraEm,
            usuarioId,
            deviceId || undefined,
        );

        return token;
    }

    private generateRandomToken(): string {
        return crypto.randomBytes(32).toString('hex');
    }

    private async enviarEmailResetSenha(email: string, token: string, nomeUsuario: string) {
        await this.mailerService.sendPasswordResetEmail(email, token, nomeUsuario);
    }


}
