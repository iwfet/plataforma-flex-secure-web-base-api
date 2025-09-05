import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import {TelaEntity} from "@app/modules/telas/entities/tela.entity";

export enum HttpMethod {
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    PATCH = 'PATCH',
    DELETE = 'DELETE'
}

@Entity('endpoint_telas')
export class EndpointTelaEntity  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({
        type: 'enum',
        enum: HttpMethod,
        nullable: true
    })
    method: HttpMethod;

    @Column({ nullable: true })
    description: string;

    @Column()
    endpoint: string;

    @ManyToOne(() => TelaEntity, (tela) => tela.endpoints)
    @JoinColumn({ name: 'tela_id' })
    tela: TelaEntity;

    @Column({ name: 'tela_id' })
    telaId: number;
}
