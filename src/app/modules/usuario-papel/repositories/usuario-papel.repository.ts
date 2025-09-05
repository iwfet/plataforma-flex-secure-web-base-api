import { Injectable } from '@nestjs/common';
import { UsuarioPapelEntity } from '../entities/usuario-papel.entity';
import { OrmRepository } from '@core/module/database/util/orm.repository';
import { UsuarioEntity } from '@app/modules/usuarios/entities/usuario.entity';
import { PapelEntity } from '@app/modules/papeis/entities/papel.entity';

@Injectable()
export class UsuarioPapelRepository extends OrmRepository {
    constructor() {
        super();
    }

    async findByUsuarioId(usuarioId: number): Promise<UsuarioPapelEntity | null> {
        return this.findOneTransacitioned(UsuarioPapelEntity, {
            where: { usuario: { id: usuarioId } },
            relations: ['usuario', 'papel'],
        });
    }

    async findById(id: number): Promise<UsuarioPapelEntity | null> {
        return this.findOneTransacitioned(UsuarioPapelEntity, {
            where: { id },
            relations: ['usuario', 'papel'],
        });
    }

    async create(usuarioId: number, papelId: number): Promise<UsuarioPapelEntity> {
        const newAssociation = new UsuarioPapelEntity();
        newAssociation.usuario = { id: usuarioId } as UsuarioEntity;
        newAssociation.papel = { id: papelId } as PapelEntity;
        return this.saveTransacitioned(UsuarioPapelEntity, newAssociation);
    }

    async updatePapel(id: number, papelId: number): Promise<void> {
        await this.updateTransacitioned(
            UsuarioPapelEntity,
            { id },
            { papel: { id: papelId } as PapelEntity }
        );
    }

    async remove(id: number): Promise<void> {
        await this.deleteWhereTransacitioned(UsuarioPapelEntity, { id });
    }

    async findByPapelId(papelId: number): Promise<UsuarioPapelEntity[]> {
        return this.findAllTransacitioned(UsuarioPapelEntity, {
            where: { papel: { id: papelId } },
            relations: ['usuario', 'papel']
        });
    }

    async listarTodasAssociacoes(): Promise<UsuarioPapelEntity[]> {
        return this.findAllTransacitioned(UsuarioPapelEntity, {
            relations: ['usuario', 'papel']
        });
    }
}