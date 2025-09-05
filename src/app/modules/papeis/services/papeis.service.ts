import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import PapelRepository from '../repositories/papel.repository';
import { CreatePapelDto } from '../dtos/create-papel.dto';
import { UpdatePapelDto } from '../dtos/update-papel.dto';
import { Papel } from '../models/papel.model';
import { PapelFactory } from '../factories/papel.factory';
import { PermissionsService } from '@app/auth/services/permissions.service';
import { PermissaoTelaDto } from '../dtos/permissao-tela.dto';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class PapeisService {
    constructor(
        private readonly papelRepository: PapelRepository,
        private readonly papelFactory: PapelFactory,
        private readonly permissionsService: PermissionsService,
    ) {}

    async findAll(): Promise<Papel[]> {
        const entities = await this.papelRepository.findAllPapeis();
        return entities
            .map(entity => this.papelFactory.createFromEntity(entity))
            .filter((p): p is Papel => p !== null);
    }

    async findOne(id: number): Promise<Papel> {
        const entity = await this.papelRepository.findByIdWithRelations(id);
        if (!entity) {
            throw new NotFoundException(`Papel com ID ${id} não encontrado.`);
        }
        return this.papelFactory.createFromEntity(entity)!;
    }

    async create(createPapelDto: CreatePapelDto): Promise<Papel> {
        const existingPapel = await this.papelRepository.findByNome(createPapelDto.nomePapel);
        if (existingPapel) {
            throw new ConflictException('Já existe um papel com este nome.');
        }

        const savedEntity = await this.papelRepository.create(createPapelDto);
        return this.papelFactory.createFromEntity(savedEntity)!;
    }

    async update(id: number, updatePapelDto: UpdatePapelDto): Promise<Papel> {
        // Otimização: Buscamos a entidade completa apenas uma vez.
        const papelEntity = await this.papelRepository.findByIdWithRelations(id);
        if (!papelEntity) {
            throw new NotFoundException(`Papel com ID ${id} não encontrado.`);
        }

        if (updatePapelDto.nomePapel) {
            const existingPapel = await this.papelRepository.findByNome(updatePapelDto.nomePapel);
            if (existingPapel && existingPapel.id !== id) {
                throw new ConflictException('O nome de papel fornecido já está em uso por outro papel.');
            }
        }

        await this.papelRepository.updatePapel(id, updatePapelDto);
        await this.invalidateUsersWithPapelCache(id);

        // Reutilizamos a busca inicial e aplicamos as alterações para a resposta.
        Object.assign(papelEntity, updatePapelDto);
        return this.papelFactory.createFromEntity(papelEntity)!;
    }

    async remove(id: number): Promise<{ id: number }> {
        const entity = await this.papelRepository.findByIdWithRelations(id);
        if (!entity) {
            throw new NotFoundException(`Papel com ID ${id} não encontrado.`);
        }
        if (entity.usuariosPapeis && entity.usuariosPapeis.length > 0) {
            throw new BadRequestException('Não é possível remover um papel que possui usuários associados.');
        }

        await this.invalidateUsersWithPapelCache(id);

        if (entity.permissoes && entity.permissoes.length > 0) {
            const idsPermissoes = entity.permissoes.map(p => p.id);
            await this.papelRepository.deleteAllPermissoes(idsPermissoes);
        }

        await this.papelRepository.delete(id);
        return { id };
    }

    async addTelaPermissao(papelId: number, telaId: number): Promise<{ papelId: number; telaId: number }> {
        await this.findOne(papelId);

        const existingPermissao = await this.papelRepository.findPermissao(papelId, telaId);
        if (existingPermissao) {
            throw new ConflictException('Esta permissão já foi concedida a este papel.');
        }

        await this.papelRepository.createPermissao(papelId, telaId);
        await this.invalidateUsersWithPapelCache(papelId);
        return { papelId, telaId };
    }

    async removeTelaPermissao(papelId: number, telaId: number): Promise<{ papelId: number; telaId: number }> {
        const permissao = await this.papelRepository.findPermissao(papelId, telaId);
        if (!permissao) {
            throw new NotFoundException('Permissão não encontrada para este papel e tela.');
        }

        await this.papelRepository.deletePermissao(permissao.id);
        await this.invalidateUsersWithPapelCache(papelId);
        return { papelId, telaId };
    }

    async getPermissoesByPapel(papelId: number): Promise<PermissaoTelaDto[]> {
        const papelEntity = await this.papelRepository.findByIdWithRelations(papelId);
        if (!papelEntity || !papelEntity.permissoes) {
            return [];
        }

        const permissoesPlain = papelEntity.permissoes.map(p => ({
            telaId: p.tela.id,
            nomeTela: p.tela.nomeTela,
            path: p.tela.path,
            icone: p.tela.icone,
        }));

        return plainToInstance(PermissaoTelaDto, permissoesPlain, {
            excludeExtraneousValues: true,
        });
    }

    private async invalidateUsersWithPapelCache(papelId: number): Promise<void> {
        const usuariosComPapel = await this.papelRepository.findUserIdsByPapelId(papelId);

        const promises = usuariosComPapel.map(row =>
            this.permissionsService.invalidateUserPermissionsCache(row.usuario_id)
        );

        await Promise.all(promises);
    }
}