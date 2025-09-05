import {UsuarioEntity} from "@app/modules/usuarios/entities/usuario.entity";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';


@Entity('password_reset_tokens')
export class PasswordResetTokenEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    token: string;

    @Column({ name: 'data_solicitacao' })
    dataSolicitacao: Date;

    @Column({ name: 'data_expiracao' })
    dataExpiracao: Date;

    @Column({ default: false })
    utilizado: boolean;

    @ManyToOne(() => UsuarioEntity, (usuario) => usuario.passwordResetTokens)
    @JoinColumn({ name: 'usuario_id' })
    usuario: UsuarioEntity;

    @Column({ name: 'usuario_id' })
    usuarioId: number;

    @Column({ nullable: true, name: 'dispositivo_info' })
    dispositivoInfo?: string;


    isValido(): boolean {
        const agora = new Date();
        return !this.utilizado && agora <= this.dataExpiracao;
    }
}
