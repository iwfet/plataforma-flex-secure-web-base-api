import {EndpointTelasModule} from "@app/modules/endpoint-telas/endpoint-telas.module";
import {TelasController} from "@app/modules/telas/controllers/telas.controller";
import {TelaEntity} from "@app/modules/telas/entities/tela.entity";
import {TelaFactory} from "@app/modules/telas/factories/tela.factory";
import TelaRepository from "@app/modules/telas/repositories/tela.repository";
import {TelasService} from "@app/modules/telas/services/telas.service";
import {Module} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';

@Module({
    imports: [TypeOrmModule.forFeature([TelaEntity]), EndpointTelasModule],
    controllers: [TelasController],
    providers: [TelasService, TelaFactory, TelaRepository],
    exports: [TelasService, TelaFactory, TelaRepository],
})
export class TelasModule {
}
