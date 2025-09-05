import { Injectable, NotFoundException } from '@nestjs/common';
import { UsuarioPapelRepository } from '../repositories/usuario-papel.repository';
import { UsuarioPapel } from '../models/usuario-papel.model';
import { UsuarioPapelFactory } from '../factories/usuario-papel.factory';
import { PermissionsService } from "@app/auth/services/permissions.service";
import { PapeisService } from "@app/modules/papeis/services/papeis.service";
import { UsuariosService } from "@app/modules/usuarios/services/usuarios.service";

@Injectable()
export class UsuarioPapelService {
    constructor(
        private readonly usuarioPapelRepository: UsuarioPapelRepository,
        private readonly usuariosService: UsuariosService,
        private readonly papeisService: PapeisService,
        private readonly permissionsService: PermissionsService,
        private readonly usuarioPapelFactory: UsuarioPapelFactory
    ) {}

    async atribuirPapel(usuarioId: number, papelId: number): Promise<UsuarioPapel> {
        const [usuario, papel] = await Promise.all([
            this.usuariosService.findOne(usuarioId),
            this.papeisService.findOne(papelId),
        ]);

        const associacaoExistente = await this.usuarioPapelRepository.findByUsuarioId(usuarioId);

        if (associacaoExistente && associacaoExistente.papel.id === papelId) {
            return this.usuarioPapelFactory.createFromEntity(associacaoExistente)!;
        }

        let resultingAssociationEntity;

        if (associacaoExistente) {
            await this.usuarioPapelRepository.updatePapel(associacaoExistente.id, papelId);
            resultingAssociationEntity = await this.usuarioPapelRepository.findById(associacaoExistente.id);
        } else {
            resultingAssociationEntity = await this.usuarioPapelRepository.create(usuarioId, papelId);
        }

        await this.permissionsService.invalidateUserPermissionsCache(usuarioId);

        return this.usuarioPapelFactory.createFromEntity(resultingAssociationEntity!)!;
    }

    async removerPapel(usuarioId: number): Promise<{ success: boolean }> {
        const association = await this.usuarioPapelRepository.findByUsuarioId(usuarioId);

        if (association) {
            await this.usuarioPapelRepository.remove(association.id);
            await this.permissionsService.invalidateUserPermissionsCache(usuarioId);
        }

        return { success: true };
    }

    async listarUsuariosPorPapel(papelId: number): Promise<UsuarioPapel[]> {
        await this.papeisService.findOne(papelId);

        const entities = await this.usuarioPapelRepository.findByPapelId(papelId);
        return entities.map(entity => this.usuarioPapelFactory.createFromEntity(entity)!);
    }

    // CORREÇÃO: Método renomeado para corresponder à chamada do controller.
    async buscarPapelUsuario(usuarioId: number): Promise<UsuarioPapel> {
        const association = await this.usuarioPapelRepository.findByUsuarioId(usuarioId);
        if (!association) {
            throw new NotFoundException(`Nenhum papel encontrado para o usuário com ID ${usuarioId}`);
        }

        return this.usuarioPapelFactory.createFromEntity(association)!;
    }

    async listarTodos(): Promise<UsuarioPapel[]> {
        const entities = await this.usuarioPapelRepository.listarTodasAssociacoes();
        return entities.map(entity => this.usuarioPapelFactory.createFromEntity(entity)!);
    }
}