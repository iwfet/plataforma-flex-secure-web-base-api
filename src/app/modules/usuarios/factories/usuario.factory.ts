import { Injectable } from '@nestjs/common';
import { Usuario } from '../models/usuario.model';
import { UsuarioEntity } from '../entities/usuario.entity';

@Injectable()
export class UsuarioFactory {
    createFromEntity(entity: UsuarioEntity | null | undefined): Usuario | null {
        if (!entity) return null;

        const usuario = new Usuario();
        usuario.id = entity.id;
        usuario.nomeUsuario = entity.nomeUsuario;
        usuario.email = entity.email;
        usuario.ativo = entity.ativo;
        usuario.admin = entity.admin;
        usuario.fotoPerfil = entity.fotoPerfil;

        if (entity.usuarioPapel) {
            usuario.papelId = entity.usuarioPapel.papel?.id;
            usuario.papelNome = entity.usuarioPapel.papel?.nomePapel;
        }

        return usuario;
    }
}
