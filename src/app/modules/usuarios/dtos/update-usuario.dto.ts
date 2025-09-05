import { IsBoolean, IsEmail, IsOptional, MinLength } from 'class-validator';

export class UpdateUsuarioDto {
    @IsOptional()
    nomeUsuario?: string;

    @IsOptional()
    @IsEmail({}, { message: 'Email inválido' })
    email?: string;

    @IsOptional()
    @MinLength(6, { message: 'Senha deve ter pelo menos 6 caracteres' })
    senha?: string;

    @IsOptional()
    @IsBoolean()
    ativo?: boolean;

    @IsOptional()
    @IsBoolean()
    admin?: boolean;

    @IsOptional()
    papelId?: number;
}
