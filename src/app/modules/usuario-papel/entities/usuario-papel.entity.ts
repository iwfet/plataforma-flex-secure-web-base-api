import {PapelEntity} from "@app/modules/papeis/entities/papel.entity";
import {UsuarioEntity} from "@app/modules/usuarios/entities/usuario.entity";
import {Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn} from 'typeorm';


@Entity('usuario_papel')
export class UsuarioPapelEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => UsuarioEntity, (usuario) => usuario.usuarioPapel)
    @JoinColumn({name: 'usuario_id'})
    usuario: UsuarioEntity;

    @ManyToOne(() => PapelEntity, (papel) => papel.usuariosPapeis)
    @JoinColumn({name: 'papel_id'})
    papel: PapelEntity;
}
