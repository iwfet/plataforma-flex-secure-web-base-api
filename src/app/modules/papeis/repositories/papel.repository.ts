import { PapelEntity } from "@app/modules/papeis/entities/papel.entity";
import { PapelPermissaoTelaEntity } from "@app/modules/papel-permissao-tela/entities/papel-permissao-tela.entity";
import { CreatePapelDto } from "@app/modules/papeis/dtos/create-papel.dto";
import { UpdatePapelDto } from "@app/modules/papeis/dtos/update-papel.dto";
import {TelaEntity} from "@app/modules/telas/entities/tela.entity";
import { OrmRepository } from "@core/module/database/util/orm.repository";
import { Injectable } from '@nestjs/common';
import { In } from "typeorm";

@Injectable()
export default class PapelRepository extends OrmRepository {
    constructor() {
        super();
    }

    async findAllPapeis(): Promise<PapelEntity[]> {
        return this.findAllTransacitioned(PapelEntity);
    }

    async findByIdWithRelations(id: number): Promise<PapelEntity | null> {
        return this.findOneTransacitioned(PapelEntity, {
            where: { id },
            relations: ['permissoes', 'permissoes.tela', 'usuariosPapeis'],
        });
    }

    async findByNome(nomePapel: string): Promise<PapelEntity | null> {
        return this.findOneTransacitioned(PapelEntity, {
            where: { nomePapel },
        });
    }

    async create(createPapelDto: CreatePapelDto): Promise<PapelEntity> {
        const newPapelEntity = new PapelEntity();
        Object.assign(newPapelEntity, createPapelDto);
        return this.saveTransacitioned(PapelEntity, newPapelEntity);
    }


    async updatePapel(id: number, updatePapelDto: UpdatePapelDto): Promise<void> {
        await this.updateTransacitioned(PapelEntity, { id }, updatePapelDto);
    }

    async delete(id: number): Promise<void> {
        await this.deleteWhereTransacitioned(PapelEntity, { id });
    }

    async findPermissao(papelId: number, telaId: number): Promise<PapelPermissaoTelaEntity | null> {
        return this.findOneTransacitioned(PapelPermissaoTelaEntity, {
            where: { papel: { id: papelId }, tela: { id: telaId } },
        });
    }

    async createPermissao(papelId: number, telaId: number): Promise<void> {
        const newPermissao = new PapelPermissaoTelaEntity();
        newPermissao.papel = { id: papelId } as PapelEntity;
        newPermissao.tela = { id: telaId } as TelaEntity;

        await this.saveTransacitioned(PapelPermissaoTelaEntity, newPermissao);
    }


    async deletePermissao(id: number): Promise<void> {
        await this.deleteWhereTransacitioned(PapelPermissaoTelaEntity, { id });
    }

    async deleteAllPermissoes(ids: number[]): Promise<void> {
        if (ids.length === 0) return;
        await this.deleteWhereTransacitioned(PapelPermissaoTelaEntity, {
            id: In(ids),
        });
    }

    async findUserIdsByPapelId(papelId: number): Promise<{ usuario_id: number }[]> {
        return this.executarQuery('papeis.findUserIdsByPapelId' as any, { papelId });
    }
}