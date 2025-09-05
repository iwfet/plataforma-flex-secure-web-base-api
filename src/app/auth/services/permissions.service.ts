
import {AuthService} from "@app/auth/services/auth.service";
import {OrmUtil} from "@core/module/database/orm.util";
import {Inject, Injectable} from '@nestjs/common';
import {CACHE_MANAGER} from '@nestjs/cache-manager';
import {Cache} from 'cache-manager';
import {AuthPermissionsRepository} from "@app/auth/repositories/auth-permissions.repository";
import {TelaPermitidaDto} from "@app/modules/telas/dtos/tela-permitida.dto";

@Injectable()
export class PermissionsService {
    constructor(
        private readonly ormUtil:OrmUtil,
        private readonly authPermissionsRepository: AuthPermissionsRepository,
        @Inject(CACHE_MANAGER) private cacheManager: Cache
    ) {
    }

    // Método original para obter endpoints
    async getPermittedEndpoints(usuarioId: number): Promise<string[]> {
        const cacheKey = `endpoints_user_${usuarioId}`;
        const cachedEndpoints = await this.cacheManager.get<string[]>(cacheKey);

        if (cachedEndpoints) {
            return cachedEndpoints;
        }

        const endpoints = await this.ormUtil.withTransaction(()=>this.authPermissionsRepository.getPermittedEndpoints(usuarioId)) ;
        await this.cacheManager.set(cacheKey, endpoints, 300);

        return endpoints;
    }

    // Método original - manter para compatibilidade
    async getPermittedTelaIds(usuarioId: number, admin: boolean): Promise<number[]> {
        const cacheKey = `tela_ids_user_${usuarioId}`;
        const cachedTelaIds = await this.cacheManager.get<number[]>(cacheKey);

        if (cachedTelaIds) {
            return cachedTelaIds;
        }

        let telaIds: number[];

        if (admin) {
            telaIds = await this.ormUtil.withTransaction(()=> this.authPermissionsRepository.getAllActiveTelaIds());
        } else {
            telaIds = await this.ormUtil.withTransaction(()=> this.authPermissionsRepository.getPermissoesByUsuarioAtivas(usuarioId));
        }

        await this.cacheManager.set(cacheKey, telaIds, 300);

        return telaIds;
    }

    // Novo método para obter telas completas
    async getPermittedTelas(usuarioId: number, admin: boolean): Promise<TelaPermitidaDto[]> {
        const cacheKey = `telas_user_${usuarioId}`;
        const cachedTelas = await this.cacheManager.get<TelaPermitidaDto[]>(cacheKey);

        if (cachedTelas) {
            return cachedTelas;
        }

        let telas: TelaPermitidaDto[];

        if (admin) {
            telas = await this.ormUtil.withTransaction(()=> this.authPermissionsRepository.getAllActiveTelas());
        } else {
            telas = await this.ormUtil.withTransaction(()=> this.authPermissionsRepository.getPermissoesByUsuarioAtivasCompletas(usuarioId));
        }

        await this.cacheManager.set(cacheKey, telas, 300);

        return telas;
    }

    async verificarDispositivoAtivo(deviceId: string): Promise<boolean> {
        const cacheKey = `dispositivo_ativo_${deviceId}`;
        const cachedStatus = await this.cacheManager.get<boolean>(cacheKey);
        if (cachedStatus !== undefined && cachedStatus !== null) {
            return cachedStatus;
        }


        const ativo = await this.authPermissionsRepository.verificarDispositivoAtivo(deviceId);

        // Cache com tempo reduzido para maior segurança
        await this.cacheManager.set(cacheKey, ativo, 60); // 1 minuto

        return ativo;
    }

    async invalidateDeviceStatusCache(deviceId: string): Promise<void> {
        await this.cacheManager.del(`dispositivo_ativo_${deviceId}`);
    }

    // Invalidar cache quando as permissões mudam
    async invalidateUserPermissionsCache(usuarioId: number): Promise<void> {
        await this.cacheManager.del(`endpoints_user_${usuarioId}`);
        await this.cacheManager.del(`tela_ids_user_${usuarioId}`);
        await this.cacheManager.del(`telas_user_${usuarioId}`);
    }
}
