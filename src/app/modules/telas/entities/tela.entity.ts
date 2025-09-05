import {EndpointTelaEntity} from "@app/modules/endpoint-telas/entities/endpoint-tela.entity";
import {PapelPermissaoTelaEntity} from "@app/modules/papel-permissao-tela/entities/papel-permissao-tela.entity";
import {Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn} from 'typeorm';

@Entity('telas')
export class TelaEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({name: 'nome_tela', unique: true})
    nomeTela: string;

    @Column({unique: true})
    path: string;

    @Column({nullable: true})
    descricao?: string;

    @Column({default: true})
    ativo: boolean;

    @Column({name: 'ordem', default: 0})
    ordem: number;

    @Column({nullable: true})
    icone?: string;

    // Relação para tela pai
    @ManyToOne(() => TelaEntity, tela => tela.subtelas, {nullable: true})
    @JoinColumn({name: 'tela_pai_id'})
    telaPai: TelaEntity;

    @Column({name: 'tela_pai_id', nullable: true})
    telaPaiId?: number | null;

    @OneToMany(() => TelaEntity, tela => tela.telaPai)
    subtelas: TelaEntity[];

    @OneToMany(() => EndpointTelaEntity, (endpoint) => endpoint.tela)
    endpoints: EndpointTelaEntity[];

    @OneToMany(() => PapelPermissaoTelaEntity, (permissao) => permissao.tela)
    permissoesPapeis: PapelPermissaoTelaEntity[];
}
