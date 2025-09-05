import { IsNotEmpty, IsOptional } from 'class-validator';

export class DeviceInfoDto {
    @IsOptional()
    deviceId?: string;

    @IsNotEmpty({ message: 'Nome do dispositivo é obrigatório' })
    deviceName: string;

    @IsOptional()
    plataforma?: string;

    @IsOptional()
    userAgent?: string;

    @IsOptional()
    os?: string;

    @IsOptional()
    browser?: string;

    @IsOptional()
    deviceType?: string;

    @IsOptional()
    language?: string;

    @IsOptional()
    screen?: { width: number, height: number };
}
