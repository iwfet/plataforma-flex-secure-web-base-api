import {HttpMethod} from "@app/modules/endpoint-telas/entities/endpoint-tela.entity";
import {EndpointTela} from "@app/modules/endpoint-telas/models/endpoint-tela.model";
import {CreateEndpointTelaDto} from "@app/modules/telas/dtos/create-endpoint-tela.dto";
import {CreateTelaDto} from "@app/modules/telas/dtos/create-tela.dto";
import {UpdateTelaDto} from "@app/modules/telas/dtos/update-tela.dto";
import {Tela} from "@app/modules/telas/models/tela.model";
import TelaRepository from "@app/modules/telas/repositories/tela.repository";
import { Injectable } from '@nestjs/common';

@Injectable()
export class TelasService {
    constructor(
        private readonly telaRepository: TelaRepository,
    ) {}

    async findAll(): Promise<Tela[]> {
        // CORRIGIDO: Chamando o método renomeado no repositório.
        return this.telaRepository.listarTelasPrincipais();
    }

    async findOne(id: number): Promise<Tela> {
        return this.telaRepository.findById(id);
    }

    async create(createTelaDto: CreateTelaDto): Promise<Tela> {
        return this.telaRepository.create(createTelaDto);
    }

    async update(id: number, updateTelaDto: UpdateTelaDto): Promise<Tela> {
        // CORRIGIDO: Chamando o método renomeado no repositório.
        return this.telaRepository.atualizarTela(id, updateTelaDto);
    }

    async remove(id: number): Promise<{ id: number }> {
        return this.telaRepository.remove(id);
    }

    async addEndpoint(telaId: number, createEndpointTelaDto: CreateEndpointTelaDto): Promise<EndpointTela> {
        return this.telaRepository.addEndpoint(telaId, createEndpointTelaDto);
    }

    async removeEndpoint(telaId: number, endpointId: number): Promise<{ telaId: number, endpointId: number }> {
        return this.telaRepository.removeEndpoint(telaId, endpointId);
    }

    async getEndpointsByTela(telaId: number, method?: HttpMethod | null): Promise<EndpointTela[]> {
        return this.telaRepository.getEndpointsByTela(telaId, method);
    }

    async getPermittedEndpoints(usuarioId: number): Promise<string[]> {
        return this.telaRepository.getPermittedEndpoints(usuarioId);
    }

    async getSubtelas(telaId: number): Promise<Tela[]> {
        return this.telaRepository.getSubtelas(telaId);
    }

    async moverSubtela(subtelaId: number, novoPaiId: number | null): Promise<Tela> {
        return this.telaRepository.moverSubtela(subtelaId, novoPaiId);
    }

    async reordenarSubtelas(telaId: number, subtelasOrdem: {id: number, ordem: number}[]): Promise<Tela[]> {
            await this.telaRepository.reordenarSubtelas(telaId, subtelasOrdem);
            return this.telaRepository.getSubtelas(telaId);
    }
}