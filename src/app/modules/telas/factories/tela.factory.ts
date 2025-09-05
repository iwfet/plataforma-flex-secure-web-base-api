import {TelaEntity} from "@app/modules/telas/entities/tela.entity";
import {Tela} from "@app/modules/telas/models/tela.model";
import { Injectable } from '@nestjs/common';

@Injectable()
export class TelaFactory {
    createFromEntity(entity: TelaEntity | null, loadSubtelas = true): Tela |null {
        if (!entity) return null;

        const tela = new Tela();
        tela.id = entity.id;
        tela.nomeTela = entity.nomeTela;
        tela.path = entity.path;
        tela.descricao = entity.descricao;
        tela.ativo = entity.ativo;
        tela.icone = entity.icone;
        tela.ordem = entity.ordem;
        tela.telaPaiId = entity.telaPaiId;

        if (loadSubtelas && entity.subtelas && entity.subtelas.length > 0) {
            tela.subtelas = entity.subtelas.map(subtelaEntity =>
                this.createFromEntity(subtelaEntity, true)
            )   .filter((subtela): subtela is Tela => subtela !== null)
                .sort((a, b) => a.ordem - b.ordem);
        }

        return tela;
    }
}
