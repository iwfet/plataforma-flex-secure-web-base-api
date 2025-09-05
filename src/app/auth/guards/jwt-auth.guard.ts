import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import {TokenExpiredError} from "@nestjs/jwt";
import {IS_ALLOW_ACCESS} from "@app/auth/decorators/allow-access.decorator";

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    constructor(private reflector: Reflector) {
        super();
    }

    canActivate(context: ExecutionContext) {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        const allowAccess = this.reflector.getAllAndOverride<boolean>(IS_ALLOW_ACCESS, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (isPublic || allowAccess) {
            return true;
        }

        return super.canActivate(context);
    }

    handleRequest(err, user, info) {
        if (info instanceof TokenExpiredError) {
            throw new UnauthorizedException('Token expirado');
        }

        if (err || !user) {
            throw err || new UnauthorizedException('Acesso não autorizado');
        }
        return user;
    }
}
