import {Module} from "@nestjs/common";
import {TypeOrmModule} from "@nestjs/typeorm";
import {UsuarioEntity} from "@app/modules/usuarios/entities/usuario.entity";
import {UsuariosController} from "@app/modules/usuarios/controllers/usuarios.controller";
import {UsuariosService} from "@app/modules/usuarios/services/usuarios.service";
import {UsuarioFactory} from "@app/modules/usuarios/factories/usuario.factory";
import UsuarioRepository from "@app/modules/usuarios/repositories/usuario.repository";

@Module({
    imports: [TypeOrmModule.forFeature([UsuarioEntity])],
    controllers: [UsuariosController],
    providers: [UsuariosService, UsuarioFactory, UsuarioRepository],
    exports: [UsuariosService, UsuarioFactory, UsuarioRepository],
})
export class UsuariosModule {
}
