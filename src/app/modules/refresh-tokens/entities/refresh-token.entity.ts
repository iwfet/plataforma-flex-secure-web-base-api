import {UsuarioEntity} from "@app/modules/usuarios/entities/usuario.entity";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';


@Entity('refresh_tokens')
export class RefreshTokenEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    token: string;

    @Column({ name: 'expira_em' })
    expiraEm: Date;

    @Column({ default: false })
    revogado: boolean;

    @ManyToOne(() => UsuarioEntity, (usuario) => usuario.refreshTokens)
    @JoinColumn({ name: 'usuario_id' })
    usuario: UsuarioEntity;

    @Column({ name: 'usuario_id' })
    usuarioId: number;

    @Column({ name: 'dispositivo_info', nullable: true })
    dispositivoInfo?: string;
}
