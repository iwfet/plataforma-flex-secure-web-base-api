import {PasswordResetController} from "@app/modules/password-reset/controllers/password-reset.controller";
import {PasswordResetTokenEntity} from "@app/modules/password-reset/entities/password-reset-token.entity";
import PasswordResetTokenRepository from "@app/modules/password-reset/repositories/password-reset-token.repository";
import {PasswordResetService} from "@app/modules/password-reset/services/password-reset.service";
import {RefreshTokensModule} from "@app/modules/refresh-tokens/refresh-tokens.module";
import {UsuariosModule} from "@app/modules/usuarios/usuarios.module";
import {EmailModule} from "@core/module/mailer/mailer.module";
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [
        TypeOrmModule.forFeature([PasswordResetTokenEntity]),
        UsuariosModule,
        RefreshTokensModule,
        EmailModule
    ],
    controllers: [PasswordResetController],
    providers: [PasswordResetService, PasswordResetTokenRepository],
    exports: [PasswordResetService, PasswordResetTokenRepository],
})
export class PasswordResetModule {}
