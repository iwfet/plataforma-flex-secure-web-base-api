import {IsNumber, IsString, IsBoolean, IsOptional, IsArray} from 'class-validator';
import {Type} from "class-transformer";

export class TelaPermitidaDto {
    @IsNumber()
    id: number;

    @IsString()
    nomeTela: string;

    @IsString()
    path: string;

    @IsOptional()
    @IsString()
    descricao?: string;

    @IsBoolean()
    ativo: boolean;


    @IsNumber()
    ordem: number;

    @IsOptional()
    @IsNumber()
    telaPaiId?: number;

    @IsOptional()
    @IsString()
    icone?: string;

    @IsOptional()
    @IsArray()
    @Type(() => TelaPermitidaDto)
    subtelas?: TelaPermitidaDto[];
}
