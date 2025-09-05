import {JwtAuthGuard} from "@app/auth/guards/jwt-auth.guard";
import {HttpMethod} from "@app/modules/endpoint-telas/entities/endpoint-tela.entity";
import {CreateEndpointTelaDto} from "@app/modules/telas/dtos/create-endpoint-tela.dto";
import {CreateTelaDto} from "@app/modules/telas/dtos/create-tela.dto";
import {UpdateTelaDto} from "@app/modules/telas/dtos/update-tela.dto";
import {TelasService} from "@app/modules/telas/services/telas.service";
import {OrmController} from "@core/module/database/util/orm.controller";
import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Query,
} from '@nestjs/common';


@Controller('telas')
@UseGuards(JwtAuthGuard)
export class TelasController extends OrmController {
    constructor(private readonly telasService: TelasService) {
        super()
    }

    @Get()
    findAll() {
        return this.withTransaction(()=> this.telasService.findAll());
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.withTransaction(()=> this.telasService.findOne(+id));
    }

    @Post()
    create(@Body() createTelaDto: CreateTelaDto) {
        return this.withTransaction(()=> this.telasService.create(createTelaDto));
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateTelaDto: UpdateTelaDto) {
        return this.withTransaction(()=> this.telasService.update(+id, updateTelaDto));
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.withTransaction(()=> this.telasService.remove(+id));
    }

    @Post(':id/endpoints')
    addEndpoint(
        @Param('id') id: string,
        @Body() createEndpointTelaDto: CreateEndpointTelaDto,
    ) {
        return this.withTransaction(()=> this.telasService.addEndpoint(+id, createEndpointTelaDto));
    }

    @Delete(':id/endpoints/:endpointId')
    removeEndpoint(
        @Param('id') id: string,
        @Param('endpointId') endpointId: string,
    ) {
        return this.withTransaction(()=> this.telasService.removeEndpoint(+id, +endpointId));
    }

    @Get(':id/endpoints')
    getEndpointsByTela(
        @Param('id') id: string,
        @Query('method') method?: HttpMethod
    ) {
        return this.withTransaction(()=> this.telasService.getEndpointsByTela(+id, method));
    }

    @Get('endpoints/methods')
    getHttpMethods() {
        return Object.values(HttpMethod);
    }

    @Get(':id/subtelas')
    getSubtelas(@Param('id') id: string) {
        return this.withTransaction(()=>this.telasService.getSubtelas(+id));
    }

    @Patch(':id/mover-para/:novoPaiId')
    moverSubtela(
        @Param('id') id: string,
        @Param('novoPaiId') novoPaiId: string,
    ) {
        return this.withTransaction(()=> this.telasService.moverSubtela(+id, novoPaiId === 'null' ? null : +novoPaiId));
    }

    @Post(':id/reordenar-subtelas')
    reordenarSubtelas(
        @Param('id') id: string,
        @Body() subtelasOrdem: { id: number, ordem: number }[],
    ) {
        return this.withTransaction(()=> this.telasService.reordenarSubtelas(+id, subtelasOrdem));
    }

}
