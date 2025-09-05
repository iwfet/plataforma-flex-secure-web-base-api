import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import UsuarioRepository from '../repositories/usuario.repository';
import { CreateUsuarioDto } from '../dtos/create-usuario.dto';
import { UpdateUsuarioDto } from '../dtos/update-usuario.dto';
import { Usuario } from '../models/usuario.model';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
    constructor(
        private readonly usuarioRepository: UsuarioRepository,
    ) {}

    async findAll(): Promise<Usuario[]> {
        return this.usuarioRepository.listarTodosUsuarios();
    }

    async findOne(id: number): Promise<Usuario> {
        return this.usuarioRepository.findById(id);
    }

    async create(createUsuarioDto: CreateUsuarioDto): Promise<Usuario> {
        const existingUser = await this.usuarioRepository.findByEmailWithoutException(createUsuarioDto.email);
        if (existingUser) {
            throw new ConflictException('Já existe um usuário com este e-mail.');
        }

        const hashedPassword = await bcrypt.hash(createUsuarioDto.senha, 10);
        const userData = { ...createUsuarioDto, senha: hashedPassword };
        delete userData.papelId;

        const savedEntity = await this.usuarioRepository.create(userData);

        if (createUsuarioDto.papelId) {
            const papel = await this.usuarioRepository.findPapelById(createUsuarioDto.papelId);
            if (!papel) {
                throw new NotFoundException(`Papel com ID ${createUsuarioDto.papelId} não encontrado.`);
            }
            await this.usuarioRepository.atribuirPapel(savedEntity, papel);
        }

        return this.usuarioRepository.findById(savedEntity.id);
    }

    async update(id: number, updateUsuarioDto: UpdateUsuarioDto): Promise<Usuario> {
        const usuario = await this.usuarioRepository.findById(id);

        const { papelId, senha, ...dadosUsuario } = updateUsuarioDto;
        const updateData: Partial<UpdateUsuarioDto> = { ...dadosUsuario };

        if (senha) {
            updateData.senha = await bcrypt.hash(senha, 10);
        }

        if (Object.keys(updateData).length > 0) {
            await this.usuarioRepository.atualizarUsuario(id, updateData);
        }

        if (papelId !== undefined) {
            const associacaoExistente = await this.usuarioRepository.findUsuarioPapel(id);

            if (associacaoExistente) {
                if (papelId === null) {
                    await this.usuarioRepository.removerPapel(associacaoExistente.id);
                } else if (associacaoExistente.papel?.id !== papelId) {
                    const novoPapel = await this.usuarioRepository.findPapelById(papelId);
                    if (!novoPapel) throw new NotFoundException(`Papel com ID ${papelId} não encontrado.`);
                    await this.usuarioRepository.atualizarPapel(associacaoExistente.id, novoPapel);
                }
            } else if (papelId !== null) {
                const novoPapel = await this.usuarioRepository.findPapelById(papelId);
                if (!novoPapel) throw new NotFoundException(`Papel com ID ${papelId} não encontrado.`);

                const usuarioEntity = await this.usuarioRepository.getEntityById(id);
                if (!usuarioEntity) throw new NotFoundException(`Usuário com ID ${id} não encontrado.`);

                await this.usuarioRepository.atribuirPapel(usuarioEntity, novoPapel);
            }
        }

        return this.usuarioRepository.findById(id);
    }

    async remove(id: number): Promise<{ id: number }> {
        return this.usuarioRepository.remove(id);
    }

    async changePassword(id: number, newPassword: string): Promise<{ success: boolean }> {
        await this.usuarioRepository.findById(id);
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await this.usuarioRepository.atualizarUsuario(id, { senha: hashedPassword });
        return { success: true };
    }
}