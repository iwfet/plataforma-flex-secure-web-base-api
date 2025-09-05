import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import {IS_ALLOW_ACCESS} from "@app/auth/decorators/allow-access.decorator";

@Injectable()
export class PermissionsGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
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

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (user.admin) {
            return true;
        }


        const { method, url } = this.getEndpointInfo(context);
        const allowedEndpoints = user.allowedEndpoints || [];

        return allowedEndpoints.some(allowed => {
            // Verificar se o endpoint permitido tem o formato "METHOD /path"
            if (allowed.includes(' ')) {
                const [allowedMethod, allowedPath] = allowed.split(' ', 2);

                // Se o método não corresponder, não permitir
                if (allowedMethod !== method) {
                    return false;
                }

                // Verificar o caminho com suporte a wildcards
                if (allowedPath.endsWith('*')) {
                    const prefix = allowedPath.slice(0, -1);
                    return url.startsWith(prefix);
                }

                return allowedPath === url;
            }
            // Formato antigo (backward compatibility) - verificar apenas o caminho
            else {
                // Suporte a wildcards no endpoint
                if (allowed.endsWith('*')) {
                    const prefix = allowed.slice(0, -1);
                    return url.startsWith(prefix);
                }
                return allowed === url;
            }
        });
    }

    private getEndpointInfo(context: ExecutionContext): { method: string, url: string } {
        const request = context.switchToHttp().getRequest();
        const method = request.method;
        const url = request.url;

        return { method, url };
    }
}
