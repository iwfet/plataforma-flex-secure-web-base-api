import {PapelEntity} from "@app/modules/papeis/entities/papel.entity";
import {TelaEntity} from "@app/modules/telas/entities/tela.entity";
import {Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn} from 'typeorm';


@Entity('papel_permissao_tela')
export class PapelPermissaoTelaEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => PapelEntity, (papel) => papel.permissoes)
    @JoinColumn({name: 'papel_id'})
    papel: PapelEntity;

    @ManyToOne(() => TelaEntity, (tela) => tela.permissoesPapeis)
    @JoinColumn({name: 'tela_id'})
    tela: TelaEntity;
}
