import {HttpMethod} from "@app/modules/endpoint-telas/entities/endpoint-tela.entity";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateEndpointTelaDto {
    @IsNotEmpty({ message: 'Endpoint é obrigatório' })
    endpoint: string;

    @IsOptional()
    @IsEnum(HttpMethod, { message: 'Método HTTP inválido' })
    method?: HttpMethod;

    @IsOptional()
    @IsString({ message: 'Descrição deve ser uma string' })
    description?: string;
}
