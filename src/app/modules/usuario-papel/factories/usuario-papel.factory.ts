import { Injectable } from '@nestjs/common';
import { UsuarioPapel } from '../models/usuario-papel.model';
import { UsuarioPapelEntity } from '../entities/usuario-papel.entity';

@Injectable()
export class UsuarioPapelFactory {
  createFromEntity(entity: UsuarioPapelEntity |null | undefined): UsuarioPapel | null{
    if (!entity) return null;

    const usuarioPapel = new UsuarioPapel();
    usuarioPapel.id = entity.id;
    usuarioPapel.usuarioId = entity.usuario?.id;
    usuarioPapel.papelId = entity.papel?.id;
    
    if (entity.usuario) {
      usuarioPapel.nomeUsuario = entity.usuario.nomeUsuario;
      usuarioPapel.ativo = entity.usuario.ativo
    }
    
    if (entity.papel) {
      usuarioPapel.nomePapel = entity.papel.nomePapel;
    }
    
    return usuarioPapel;
  }
}