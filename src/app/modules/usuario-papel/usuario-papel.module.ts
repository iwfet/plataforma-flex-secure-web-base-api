import {AuthModule} from "@app/auth/auth.module";
import {PapeisModule} from "@app/modules/papeis/papeis.module";
import {UsuarioPapelController} from "@app/modules/usuario-papel/controllers/usuario-papel.controller";
import {UsuarioPapelEntity} from "@app/modules/usuario-papel/entities/usuario-papel.entity";
import {UsuarioPapelFactory} from "@app/modules/usuario-papel/factories/usuario-papel.factory";
import {UsuarioPapelRepository} from "@app/modules/usuario-papel/repositories/usuario-papel.repository";
import {UsuarioPapelService} from "@app/modules/usuario-papel/services/usuario-papel.service";
import {UsuariosModule} from "@app/modules/usuarios/usuarios.module";
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';


@Module({
  imports: [
    TypeOrmModule.forFeature([UsuarioPapelEntity]),
    UsuariosModule,
    PapeisModule,
    AuthModule
  ],
  controllers: [UsuarioPapelController],
  providers: [UsuarioPapelService, UsuarioPapelRepository, UsuarioPapelFactory],
  exports: [UsuarioPapelService, UsuarioPapelRepository],
})
export class UsuarioPapelModule {}