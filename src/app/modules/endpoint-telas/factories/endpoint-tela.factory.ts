import { Injectable } from '@nestjs/common';
import { EndpointTela } from '../models/endpoint-tela.model';
import { EndpointTelaEntity } from '../entities/endpoint-tela.entity';

@Injectable()
export class EndpointTelaFactory {
    createFromEntity(entity: EndpointTelaEntity): EndpointTela | null {
        if (!entity) return null;

        const endpointTela = new EndpointTela();
        endpointTela.id = entity.id;
        endpointTela.endpoint = entity.endpoint;
        endpointTela.telaId = entity.telaId;
        endpointTela.method = entity.method;
        endpointTela.description = entity.description;

        return endpointTela;
    }
}
