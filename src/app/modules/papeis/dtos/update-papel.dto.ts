import { IsOptional } from 'class-validator';

export class UpdatePapelDto {
    @IsOptional()
    nomePapel?: string;

    @IsOptional()
    descricao?: string;
}
