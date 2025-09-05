import { Module } from '@nestjs/common';
import {TypeOrmModule} from "@nestjs/typeorm";
import {PapelEntity} from "@app/modules/papeis/entities/papel.entity";
import {AuthModule} from "@app/auth/auth.module";
import {PapeisController} from "@app/modules/papeis/controllers/papeis.controller";
import {PapeisService} from "@app/modules/papeis/services/papeis.service";
import {PapelFactory} from "@app/modules/papeis/factories/papel.factory";
import PapelRepository from "@app/modules/papeis/repositories/papel.repository";


@Module({
    imports: [TypeOrmModule.forFeature([PapelEntity]), AuthModule],
    controllers: [PapeisController],
    providers: [PapeisService, PapelFactory, PapelRepository],
    exports: [PapeisService, PapelFactory, PapelRepository],
})
export class PapeisModule {}
