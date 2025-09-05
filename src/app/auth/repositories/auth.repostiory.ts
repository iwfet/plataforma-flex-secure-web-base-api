import {Injectable} from "@nestjs/common";

import {OrmRepository} from "@core/module/database/util/orm.repository";
import {UsuarioEntity} from "@app/modules/usuarios/entities/usuario.entity";


@Injectable()
export class AuthRepostiory extends OrmRepository {
    constructor() {
        super();
    }

    async getEntityById(id: number): Promise<UsuarioEntity|null> {
        return this.findOne(UsuarioEntity, {
            where: {id},
            relations: ['usuarioPapel', 'usuarioPapel.papel'],
        })
    }

}
