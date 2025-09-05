import { Column, Entity, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { RefreshTokenEntity } from '@app/modules/refresh-tokens/entities/refresh-token.entity';
import { UsuarioPapelEntity } from '@app/modules/usuario-papel/entities/usuario-papel.entity';
import { PasswordResetTokenEntity } from '@app/modules/password-reset/entities/password-reset-token.entity';

@Entity('usuarios')
export class UsuarioEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'nome_usuario' })
    nomeUsuario: string;

    @Column({ unique: true })
    email: string;

    @Column()
    senha: string;

    @Column({ default: true })
    ativo: boolean;

    @Column({ default: false })
    admin: boolean;

    @Column({ name: 'foto_perfil', nullable: true })
    fotoPerfil: string;

    @OneToMany(() => RefreshTokenEntity, (refreshToken) => refreshToken.usuario)
    refreshTokens: RefreshTokenEntity[];

    @OneToOne(() => UsuarioPapelEntity, (usuarioPapel) => usuarioPapel.usuario)
    usuarioPapel: UsuarioPapelEntity;

    @OneToMany(() => PasswordResetTokenEntity, (passwordResetToken) => passwordResetToken.usuario)
    passwordResetTokens: PasswordResetTokenEntity[];
}
