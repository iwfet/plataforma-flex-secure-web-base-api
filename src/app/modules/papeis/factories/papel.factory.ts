import {Injectable} from '@nestjs/common';
import {Papel} from '../models/papel.model';
import {PapelEntity} from '../entities/papel.entity';

@Injectable()
export class PapelFactory {
    createFromEntity(entity: PapelEntity|null): Papel | null {
        if (!entity) return null;

        const papel = new Papel();
        papel.id = entity.id;
        papel.nomePapel = entity.nomePapel;
        papel.descricao = entity.descricao;

        return papel;
    }
}
