import {forwardRef, Module} from "@nestjs/common";
import {TypeOrmModule} from "@nestjs/typeorm";
import {UsuarioEntity} from "@app/modules/usuarios/entities/usuario.entity";
import {PassportModule} from "@nestjs/passport";
import {JwtModule} from "@nestjs/jwt";
import {ConfigModule, ConfigService} from "@nestjs/config";
import {CacheModule} from "@core/module/cache/cache.module";
import {UsuariosModule} from "@app/modules/usuarios/usuarios.module";
import {RefreshTokensModule} from "@app/modules/refresh-tokens/refresh-tokens.module";
import {PasswordResetModule} from "@app/modules/password-reset/password-reset.module";
import {EmailModule} from "@core/module/mailer/mailer.module";
import {DeviceSessionsModule} from "@app/modules/device-sessions/device-sessions.module";
import {AuthService} from "@app/auth/services/auth.service";
import {AuthRepostiory} from "@app/auth/repositories/auth.repostiory";
import {AuthPermissionsRepository} from "@app/auth/repositories/auth-permissions.repository";
import {PermissionsService} from "@app/auth/services/permissions.service";
import {APP_GUARD} from "@nestjs/core";
import {JwtAuthGuard} from "@app/auth/guards/jwt-auth.guard";
import {PermissionsGuard} from "@app/auth/guards/permissions.guard";
import {JwtStrategy} from "@app/auth/strategies/jwt.strategy";
import {AuthController} from "@app/auth/controllers/auth.controller";

@Module({
    imports: [
        TypeOrmModule.forFeature([UsuarioEntity]),
        PassportModule.register({defaultStrategy: 'jwt'}),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                secret: configService.getOrThrow('JWT_SECRET'),
                signOptions: {
                    expiresIn: configService.getOrThrow('ACCESS_TOKEN_EXPIRATION', '20m'),
                },
            }),
        }),
        CacheModule,
        UsuariosModule,
        RefreshTokensModule,
        PasswordResetModule,
        EmailModule,
        forwardRef(() => DeviceSessionsModule),
    ],
    providers: [
        AuthService,
        AuthRepostiory,
        AuthPermissionsRepository,
        PermissionsService,
        JwtStrategy,
    ],
    controllers: [AuthController],
    exports: [AuthService, JwtModule, PermissionsService],
})
export class AuthModule {
}
