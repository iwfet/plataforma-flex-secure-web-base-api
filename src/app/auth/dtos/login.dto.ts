import { IsEmail, IsNotEmpty, IsOptional, MinLength } from 'class-validator';
import {DeviceInfoDto} from "@app/modules/device-sessions/dtos/registrar-dispositivo.dto";

export class LoginDto {
    @IsEmail({}, { message: 'Email inválido' })
    @IsNotEmpty({ message: 'Email é obrigatório' })
    email: string;

    @IsNotEmpty({ message: 'Senha é obrigatória' })
    @MinLength(6, { message: 'Senha deve ter pelo menos 6 caracteres' })
    senha: string;

    @IsOptional()
    deviceInfo?: DeviceInfoDto;
}
