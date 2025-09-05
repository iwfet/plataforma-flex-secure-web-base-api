import { Injectable } from '@nestjs/common';
import { OrmRepository } from '@core/module/database/util/orm.repository';
import {TelaPermitidaDto} from "@app/modules/telas/dtos/tela-permitida.dto";

@Injectable()
export class AuthPermissionsRepository extends OrmRepository {
    constructor() {
        super();
    }

    async getPermittedEndpoints(usuarioId: number): Promise<string[]> {
        const result = await this.executarQuery(
            'auth.getPermittedEndpoints',
            { usuarioId },
        );
        return result.map((e) => e.endpoint);
    }

    async getPermissoesByUsuarioAtivas(usuarioId: number): Promise<number[]> {
        const result = await this.executarQuery(
            'auth.getPermissoesByUsuarioAtivas',
            { usuarioId },
        );
        return result.map((r) => r.id);
    }

    async getAllActiveTelaIds(): Promise<number[]> {
        const telas = await this.executarQuery('auth.getAllActiveTelaIds', undefined);
        return telas.map((r: any) => r.id);
    }

    async getAllActiveTelas(): Promise<TelaPermitidaDto[]> {
        const telas = await this.executarQuery('auth.getAllActiveTelas', undefined);
        return this.organizeTelasInHierarchy(telas);
    }

    async getPermissoesByUsuarioAtivasCompletas(
        usuarioId: number,
    ): Promise<TelaPermitidaDto[]> {
        const telas = await this.executarQuery(
            'auth.getPermissoesByUsuarioAtivasCompletas',
            { usuarioId },
        );
        return this.organizeTelasInHierarchy(telas);
    }

    async verificarDispositivoAtivo(deviceId: string): Promise<boolean> {
        const result = await this.executarQuery(
            'auth.verificarDispositivoAtivo',
            { deviceId },
        );
        return result.length > 0 ? result[0].ativo : false;
    }

    /**
     * A lógica de negócio para organizar os dados permanece no repositório,
     * o que é uma boa prática.
     */
    private organizeTelasInHierarchy(telas: TelaPermitidaDto[]): TelaPermitidaDto[] {
        const telasMap = new Map<number, TelaPermitidaDto>();
        const telasPrincipais: TelaPermitidaDto[] = [];

        telas.forEach((tela) => {
            tela.subtelas = [];
            telasMap.set(tela.id, tela);
        });

        telas.forEach((tela) => {
            if (tela.telaPaiId) {
                const telaPai = telasMap.get(tela.telaPaiId);
                if (telaPai && Array.isArray(telaPai.subtelas)) {
                    telaPai.subtelas.push(tela);
                }
            } else {
                telasPrincipais.push(tela);
            }
        });

        telasPrincipais.sort((a, b) => a.ordem - b.ordem);
        telasPrincipais.forEach((tela) => {
            if (tela.subtelas) {
                tela.subtelas.sort((a, b) => a.ordem - b.ordem);
            }
        });

        return telasPrincipais;
    }
}