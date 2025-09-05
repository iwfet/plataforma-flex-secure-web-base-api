import { PapelEntity } from "@app/modules/papeis/entities/papel.entity";
import { UsuarioPapelEntity } from '@app/modules/usuario-papel/entities/usuario-papel.entity';
import { CreateUsuarioDto } from "@app/modules/usuarios/dtos/create-usuario.dto";
import { UpdateUsuarioDto } from "@app/modules/usuarios/dtos/update-usuario.dto";
import { UsuarioEntity } from "@app/modules/usuarios/entities/usuario.entity";
import { UsuarioFactory } from "@app/modules/usuarios/factories/usuario.factory";
import { Usuario } from "@app/modules/usuarios/models/usuario.model";
import { OrmRepository } from '@core/module/database/util/orm.repository';
import { Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export default class UsuarioRepository extends OrmRepository {
    constructor(
        private readonly usuarioFactory: UsuarioFactory,
    ) {
        super();
    }

    async listarTodosUsuarios(): Promise<Usuario[]> {
        const entities = await this.findAllTransacitioned(UsuarioEntity, {
            relations: ['usuarioPapel', 'usuarioPapel.papel'],
        });
        return entities
            .map((entity) => this.usuarioFactory.createFromEntity(entity))
            .filter((u): u is Usuario => u !== null);
    }

    async findById(id: number): Promise<Usuario> {
        const entity = await this.getEntityById(id);
        if (!entity) {
            throw new NotFoundException(`Usuário com ID ${id} não encontrado`);
        }
        return this.usuarioFactory.createFromEntity(entity)!;
    }

    async findByEmail(email: string): Promise<Usuario> {
        const entity = await this.getEntityByEmail(email);
        if (!entity) {
            throw new NotFoundException(`Usuário com email ${email} não encontrado`);
        }
        return this.usuarioFactory.createFromEntity(entity)!;
    }

    async findByEmailWithoutException(email: string): Promise<Usuario | null> {
        const entity = await this.getEntityByEmail(email);
        return entity ? this.usuarioFactory.createFromEntity(entity) : null;
    }

    async create(data: Omit<CreateUsuarioDto, 'papelId'>): Promise<UsuarioEntity> {
        const newUserEntity = new UsuarioEntity();
        Object.assign(newUserEntity, data);
        return this.saveTransacitioned(UsuarioEntity, newUserEntity);
    }

    async atribuirPapel(usuario: UsuarioEntity, papel: PapelEntity): Promise<void> {
        const newAssociation = new UsuarioPapelEntity();
        newAssociation.usuario = usuario;
        newAssociation.papel = papel;
        await this.saveTransacitioned(UsuarioPapelEntity, newAssociation);
    }

    async findPapelById(papelId: number): Promise<PapelEntity | null> {
        return this.findOneTransacitioned(PapelEntity, { where: { id: papelId } });
    }

    async findUsuarioPapel(usuarioId: number): Promise<UsuarioPapelEntity | null> {
        return this.findOneTransacitioned(UsuarioPapelEntity, {
            where: { usuario: { id: usuarioId } },
            relations: ['papel'],
        });
    }

    async atualizarPapel(usuarioPapelId: number, papel: PapelEntity): Promise<void> {
        await this.updateTransacitioned(UsuarioPapelEntity, { id: usuarioPapelId }, { papel });
    }

    async removerPapel(usuarioPapelId: number): Promise<void> {
        await this.deleteWhereTransacitioned(UsuarioPapelEntity, { id: usuarioPapelId });
    }

    async atualizarUsuario(id: number, updateUsuarioDto: Omit<UpdateUsuarioDto, 'papelId'>): Promise<void> {
        await this.updateTransacitioned(UsuarioEntity, { id }, updateUsuarioDto);
    }

    async remove(id: number): Promise<{ id: number }> {
        const entity = await this.getEntityById(id);
        if (!entity) {
            throw new NotFoundException(`Usuário com ID ${id} não encontrado`);
        }
        if (entity.usuarioPapel) {
            await this.removerPapel(entity.usuarioPapel.id);
        }
        await this.deleteWhereTransacitioned(UsuarioEntity, { id });
        return { id };
    }

    async validateUser(email: string, password: string): Promise<UsuarioEntity | null> {
        const entity = await this.getEntityByEmail(email);
        if (!entity || !entity.ativo) {
            return null;
        }
        const isPasswordValid = await bcrypt.compare(password, entity.senha);
        return isPasswordValid ? entity : null;
    }

    async getEntityById(id: number): Promise<UsuarioEntity | null> {
        return this.findOneTransacitioned(UsuarioEntity, {
            where: { id },
            relations: ['usuarioPapel', 'usuarioPapel.papel'],
        });
    }

    async getEntityByEmail(email: string): Promise<UsuarioEntity | null> {
        return this.findOneTransacitioned(UsuarioEntity, {
            where: { email },
            relations: ['usuarioPapel', 'usuarioPapel.papel'],
        });
    }
}