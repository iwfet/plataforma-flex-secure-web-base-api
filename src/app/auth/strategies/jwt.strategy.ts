import {OrmUtil} from "@core/module/database/orm.util";
import {Injectable, UnauthorizedException} from '@nestjs/common';
import {PassportStrategy} from '@nestjs/passport';
import {ExtractJwt, Strategy} from 'passport-jwt';
import {ConfigService} from '@nestjs/config';
import {JwtPayload} from '../models/jwt-payload.interface';
import {AuthRepostiory} from "@app/auth/repositories/auth.repostiory";
import {PermissionsService} from "@app/auth/services/permissions.service";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    constructor(
        private readonly configService: ConfigService,
        private readonly authRepostiory: AuthRepostiory,
        private readonly permissionsService: PermissionsService,
        private readonly ormUtil: OrmUtil,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.getOrThrow('JWT_SECRET')
        });
    }


    async validate(payload: JwtPayload) {
        return this.ormUtil.withTransaction(async () => {
            const usuario = await this.authRepostiory.getEntityById(payload.sub);

            if (!usuario || !usuario.ativo) {
                throw new UnauthorizedException();
            }

            if (!!payload.deviceId) {
                const isDispositivoAtivo = await this.permissionsService.verificarDispositivoAtivo(payload.deviceId);
                if (!isDispositivoAtivo) {
                    throw new UnauthorizedException('Sessão de dispositivo revogada');
                }
            }

            const allowedEndpoints = await this.permissionsService.getPermittedEndpoints(payload.sub);

            return {
                id: payload.sub,
                email: usuario.email,
                admin: usuario.admin,
                allowedEndpoints: allowedEndpoints,
                deviceId: payload.deviceId,
            };
        })
    }
}
