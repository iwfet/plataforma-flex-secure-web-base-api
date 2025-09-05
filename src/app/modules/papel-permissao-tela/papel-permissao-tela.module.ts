import {PapelPermissaoTelaEntity} from "@app/modules/papel-permissao-tela/entities/papel-permissao-tela.entity";
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [TypeOrmModule.forFeature([PapelPermissaoTelaEntity])],
    exports: [TypeOrmModule],
})
export class PapelPermissaoTelaModule {}
