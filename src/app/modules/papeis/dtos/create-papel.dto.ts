import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreatePapelDto {
    @IsNotEmpty({ message: 'Nome do papel é obrigatório' })
    nomePapel: string;

    @IsOptional()
    descricao?: string;
}
