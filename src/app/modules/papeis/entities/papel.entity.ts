import {Column, Entity, OneToMany, PrimaryGeneratedColumn} from 'typeorm';
import {UsuarioPapelEntity} from "@app/modules/usuario-papel/entities/usuario-papel.entity";
import {PapelPermissaoTelaEntity} from "@app/modules/papel-permissao-tela/entities/papel-permissao-tela.entity";

@Entity('papeis')
export class PapelEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({name: 'nome_papel', unique: true})
    nomePapel: string;

    @Column({nullable: true})
    descricao?: string;

    @OneToMany(() => UsuarioPapelEntity, (usuarioPapel) => usuarioPapel.papel)
    usuariosPapeis: UsuarioPapelEntity[];

    @OneToMany(() => PapelPermissaoTelaEntity, (permissao) => permissao.papel)
    permissoes: PapelPermissaoTelaEntity[];
}
