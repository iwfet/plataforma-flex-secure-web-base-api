import { IsBoolean, IsEmail, IsNotEmpty, IsOptional, MinLength } from 'class-validator';

export class CreateUsuarioDto {
    @IsNotEmpty({ message: 'Nome de usuário é obrigatório' })
    nomeUsuario: string;

    @IsEmail({}, { message: 'Email inválido' })
    @IsNotEmpty({ message: 'Email é obrigatório' })
    email: string;

    @IsNotEmpty({ message: 'Senha é obrigatória' })
    @MinLength(6, { message: 'Senha deve ter pelo menos 6 caracteres' })
    senha: string;

    @IsOptional()
    @IsBoolean()
    ativo?: boolean;

    @IsOptional()
    @IsBoolean()
    admin?: boolean;

    @IsOptional()
    papelId?: number;
}
