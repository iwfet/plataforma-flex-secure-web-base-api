import { IsNotEmpty, MinLength } from 'class-validator';

export class PasswordResetDto {
    @IsNotEmpty({ message: 'Token é obrigatório' })
    token: string;

    @IsNotEmpty({ message: 'Nova senha é obrigatória' })
    @MinLength(6, { message: 'A senha deve ter pelo menos 6 caracteres' })
    novaSenha: string;
}
