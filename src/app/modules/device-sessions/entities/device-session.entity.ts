import {Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn} from 'typeorm';
import {UsuarioEntity} from "@app/modules/usuarios/entities/usuario.entity";

@Entity('device_sessions')
export class DeviceSessionEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({name: 'device_id', unique: true})
    deviceId: string;

    @Column({name: 'device_name'})
    deviceName: string;

    @Column({nullable: true})
    plataforma?: string;

    @Column({name: 'ultimo_acesso'})
    ultimoAcesso: Date;

    @Column({default: true})
    ativo: boolean;

    @Column({name: 'data_desativacao', nullable: true})
    dataDesativacao: Date;

    @ManyToOne(() => UsuarioEntity)
    @JoinColumn({name: 'usuario_id'})
    usuario: UsuarioEntity;

    @Column({name: 'usuario_id'})
    usuarioId: number;

    // Novos campos
    @Column({nullable: true})
    userAgent?: string;

    @Column({nullable: true})
    os?: string;

    @Column({nullable: true})
    browser?: string;

    @Column({nullable: true})
    deviceType?: string;

    @Column({nullable: true})
    language?: string;

    @Column({nullable: true, type: 'json'})
    screenSize?: { width: number, height: number };
}
