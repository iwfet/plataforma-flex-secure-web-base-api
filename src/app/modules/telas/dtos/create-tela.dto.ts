import {IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString} from 'class-validator';

export class CreateTelaDto {
    @IsNotEmpty({ message: 'Nome da tela é obrigatório' })
    nomeTela: string;

    @IsNotEmpty({ message: 'Path é obrigatório' })
    path: string;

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
