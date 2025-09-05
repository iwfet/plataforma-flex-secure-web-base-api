// import {Injectable} from "@nestjs/common";
// import {EntityManager} from "typeorm";
// import {UsuarioEntity} from "@/app/modules/usuarios/entities/usuario.entity";
// import {SqlService} from "@/core/module/database/sql.service";
// import {InjectEntityManager} from "@nestjs/typeorm";
//
//
// @Injectable()
// export class UsuariosDataSource {
//
//     private readonly ormRepository: Repository<UsuarioEntity>;
//
//     constructor(
//         @InjectEntityManager()
//         private readonly globalEm: EntityManager,
//         private readonly sqlService: SqlService,
//     ) {
//
//         this.ormRepository = this.globalEm.getRepository(UsuarioEntity);
//     }
//
//     async buscarUsuario(em: EntityManager = undefined) {
//         const sql = this.sqlService.getSql('usuarios.buscar_usuario')
//
//         if (em) {
//             return em.getRepository(UsuarioEntity).query(sql)
//         } else {
//             return this.globalEm.query(sql)
//         }
//     }
//
// }
