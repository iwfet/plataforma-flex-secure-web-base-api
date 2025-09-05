import {EndpointTelaEntity, HttpMethod} from "@app/modules/endpoint-telas/entities/endpoint-tela.entity";
import {EndpointTelaFactory} from "@app/modules/endpoint-telas/factories/endpoint-tela.factory";
import {EndpointTela} from "@app/modules/endpoint-telas/models/endpoint-tela.model";
import {CreateEndpointTelaDto} from "@app/modules/telas/dtos/create-endpoint-tela.dto";
import {CreateTelaDto} from "@app/modules/telas/dtos/create-tela.dto";
import {UpdateTelaDto} from "@app/modules/telas/dtos/update-tela.dto";
import {TelaEntity} from "@app/modules/telas/entities/tela.entity";
import {TelaFactory} from "@app/modules/telas/factories/tela.factory";
import {Tela} from "@app/modules/telas/models/tela.model";
import {OrmRepository} from "@core/module/database/util/orm.repository";
import {Injectable, NotFoundException} from "@nestjs/common";
import { In, IsNull, Not } from 'typeorm';


@Injectable()
export default class TelaRepository extends OrmRepository {
    constructor(
        private readonly telaFactory: TelaFactory,
        private readonly endpointTelaFactory: EndpointTelaFactory,
    ) {
        super();
    }
    async listarTelasPrincipais(): Promise<Tela[]> {
        const entities = await this.findAllTransacitioned(TelaEntity, {
            where: { telaPaiId: IsNull() },
            relations: ['endpoints', 'subtelas', 'subtelas.endpoints'],
            order: { ordem: 'ASC' }
        });

        return entities.map((entity) =>
            this.telaFactory.createFromEntity(entity),
        ).filter((t): t is Tela => t !== null);
    }

    async findById(id: number): Promise<Tela> {
        const entity = await this.findOneTransacitioned(TelaEntity, {
            where: { id },
            relations: ['endpoints', 'subtelas', 'subtelas.endpoints', 'telaPai'],
        });

        if (!entity) {
            throw new NotFoundException(`Tela com ID ${id} não encontrada`);
        }

        return this.telaFactory.createFromEntity(entity)!;
    }

    async create(createTelaDto: CreateTelaDto): Promise<Tela> {
        const existingTela = await this.findOneTransacitioned(TelaEntity, {
            where: [
                { nomeTela: createTelaDto.nomeTela },
                { path: createTelaDto.path },
            ],
        });

        if (existingTela) {
            throw new Error(
                existingTela.nomeTela === createTelaDto.nomeTela
                    ? 'Nome de tela já cadastrado'
                    : 'Path já cadastrado',
            );
        }

        if (createTelaDto.telaPaiId) {
            const telaPai = await this.findOneTransacitioned(TelaEntity, {
                where: { id: createTelaDto.telaPaiId }
            });
            if (!telaPai) {
                throw new NotFoundException(`Tela pai com ID ${createTelaDto.telaPaiId} não encontrada`);
            }
        }

        const newTelaEntity = new TelaEntity();
        Object.assign(newTelaEntity, createTelaDto);

        const savedEntity = await this.saveTransacitioned(TelaEntity, newTelaEntity);
        return this.findById(savedEntity.id);
    }

    async atualizarTela(id: number, updateTelaDto: UpdateTelaDto): Promise<Tela> {
        const entity = await this.findOneTransacitioned(TelaEntity, { where: { id } });
        if (!entity) {
            throw new NotFoundException(`Tela com ID ${id} não encontrada`);
        }

        // Validações
        if (updateTelaDto.nomeTela && updateTelaDto.nomeTela !== entity.nomeTela) {
            const comMesmoNome = await this.findOneTransacitioned(TelaEntity, { where: { nomeTela: updateTelaDto.nomeTela, id: Not(id) } });
            if (comMesmoNome) throw new Error('Nome de tela já cadastrado');
        }
        if (updateTelaDto.path && updateTelaDto.path !== entity.path) {
            const comMesmoPath = await this.findOneTransacitioned(TelaEntity, { where: { path: updateTelaDto.path, id: Not(id) } });
            if (comMesmoPath) throw new Error('Path já cadastrado');
        }
        // Validação de ciclo (simplificada)
        if (updateTelaDto.telaPaiId && updateTelaDto.telaPaiId === id) {
            throw new Error('Uma tela não pode ser pai dela mesma');
        }

        await this.updateTransacitioned(TelaEntity, { id }, updateTelaDto);
        return this.findById(id);
    }

    async remove(id: number): Promise<{ id: number }> {
        const entity = await this.findOneTransacitioned(TelaEntity, {
            where: { id },
            relations: ['endpoints', 'permissoesPapeis', 'subtelas'],
        });

        if (!entity) {
            throw new NotFoundException(`Tela com ID ${id} não encontrada`);
        }
        if (entity.permissoesPapeis?.length > 0) {
            throw new Error('Não é possível remover uma tela que possui permissões associadas');
        }
        if (entity.subtelas?.length > 0) {
            throw new Error('Não é possível remover uma tela que possui subtelas. Remova as subtelas primeiro.');
        }

        if (entity.endpoints?.length > 0) {
            const endpointIds = entity.endpoints.map(e => e.id);
            await this.deleteWhereTransacitioned(EndpointTelaEntity, { id: In(endpointIds) });
        }

        await this.deleteWhereTransacitioned(TelaEntity, { id });
        return { id };
    }

    async addEndpoint(telaId: number, dto: CreateEndpointTelaDto): Promise<EndpointTela> {
        const telaExists = await this.findOneTransacitioned(TelaEntity, { where: { id: telaId } });
        if (!telaExists) {
            throw new NotFoundException(`Tela com ID ${telaId} não encontrada`);
        }

        const newEndpoint = new EndpointTelaEntity();
        Object.assign(newEndpoint, dto, { telaId });

        const saved = await this.saveTransacitioned(EndpointTelaEntity, newEndpoint);
        return this.endpointTelaFactory.createFromEntity(saved)!;
    }

    async removeEndpoint(telaId: number, endpointId: number): Promise<{ telaId: number, endpointId: number }> {
        const result = await this.deleteWhereTransacitioned(EndpointTelaEntity, { id: endpointId, telaId });
        if (result.affected === 0) {
            throw new NotFoundException(`Endpoint com ID ${endpointId} não encontrado para a tela ${telaId}`);
        }
        return { telaId, endpointId };
    }

    async getPermittedEndpoints(usuarioId: number): Promise<string[]> {
        const result = await this.executarQuery('auth.getPermittedEndpoints', { usuarioId });
        return result.map(e => e.endpoint);
    }


    async getEndpointsByTela(telaId: number, method?: HttpMethod | null): Promise<EndpointTela[]> {
        const tela = await this.findOneTransacitioned(TelaEntity, { where: { id: telaId } });
        if (!tela) {
            throw new NotFoundException(`Tela com ID ${telaId} não encontrada`);
        }

        const where: any = { telaId };
        if (method) {
            where.method = method;
        }

        const endpoints = await this.findAllTransacitioned(EndpointTelaEntity, {
            where,
            order: { method: 'ASC', endpoint: 'ASC' }
        });

        return endpoints.map(endpoint =>
            this.endpointTelaFactory.createFromEntity(endpoint)
        ).filter((e): e is EndpointTela => e !== null);
    }

    async getSubtelas(telaId: number): Promise<Tela[]> {
        const tela = await this.findOneTransacitioned(TelaEntity, {
            where: { id: telaId },
            relations: ['subtelas', 'subtelas.endpoints'],
        });

        if (!tela) {
            throw new NotFoundException(`Tela com ID ${telaId} não encontrada`);
        }

        return tela.subtelas
            .map(subtela => this.telaFactory.createFromEntity(subtela, false))
            .filter((t): t is Tela => t !== null)
            .sort((a, b) => a.ordem - b.ordem);
    }

    async moverSubtela(subtelaId: number, novoPaiId: number | null): Promise<Tela> {
        // Validação
        const subtela = await this.findOneTransacitioned(TelaEntity, { where: { id: subtelaId } });
        if (!subtela) {
            throw new NotFoundException(`Tela com ID ${subtelaId} não encontrada`);
        }
        if (novoPaiId !== null) {
            const novaPai = await this.findOneTransacitioned(TelaEntity, { where: { id: novoPaiId } });
            if (!novaPai) {
                throw new NotFoundException(`Tela pai com ID ${novoPaiId} não encontrada`);
            }
        }

        // Atualização - Esta lógica complexa deve ser garantida por uma transação no SERVICE
        await this.updateTransacitioned(TelaEntity, { id: subtelaId }, { telaPaiId: novoPaiId });

        return this.findById(subtelaId);
    }

    async reordenarSubtelas(telaId: number, subtelasOrdem: {id: number, ordem: number}[]): Promise<Tela[]> {
        const tela = await this.findOneTransacitioned(TelaEntity, {
            where: { id: telaId },
            relations: ['subtelas'],
        });
        if (!tela) {
            throw new NotFoundException(`Tela com ID ${telaId} não encontrada`);
        }
        for (const item of subtelasOrdem) {
            await this.updateTransacitioned(TelaEntity, { id: item.id, telaPaiId: telaId }, { ordem: item.ordem });
        }
        return this.getSubtelas(telaId);
    }
}