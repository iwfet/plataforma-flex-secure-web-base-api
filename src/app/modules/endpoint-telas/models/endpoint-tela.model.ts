import { HttpMethod } from '../entities/endpoint-tela.entity';

export class EndpointTela {
    id: number;
    endpoint: string;
    telaId: number;
    method?: HttpMethod;
    description?: string;
}
