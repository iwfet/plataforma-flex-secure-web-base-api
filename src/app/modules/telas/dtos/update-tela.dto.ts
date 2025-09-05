import {IsBoolean, IsNumber, IsOptional, IsString} from 'class-validator';

export class UpdateTelaDto {
    @IsOptional()
    nomeTela?: string;

    @IsOptional()
    path?: string;

    @IsOptional()
    descricao?: string;

    @IsOptional()
    @IsBoolean()
    ativo?: boolean;

    @IsOptional()
    @IsNumber()
    ordem?: number;

    @IsOptional()
    @IsNumber()
    telaPaiId?: number;

    @IsOptional()
    @IsString()
    icone?: string;
}
