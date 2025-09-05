import {IsEmail, IsNotEmpty, IsOptional} from 'class-validator';

export class PasswordResetRequestDto {
    @IsEmail({}, {message: 'Email inválido'})
    @IsNotEmpty({message: 'Email é obrigatório'})
    email: string;

    @IsOptional()
    dispositivoInfo?: string;
}
