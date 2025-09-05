import {Module} from "@nestjs/common";
import {TypeOrmModule} from "@nestjs/typeorm";
import {EndpointTelaEntity} from "@app/modules/endpoint-telas/entities/endpoint-tela.entity";
import {EndpointTelaFactory} from "@app/modules/endpoint-telas/factories/endpoint-tela.factory";

@Module({
    imports: [TypeOrmModule.forFeature([EndpointTelaEntity])],
    providers: [EndpointTelaFactory],
    exports: [EndpointTelaFactory, TypeOrmModule],
})
export class EndpointTelasModule {
}
