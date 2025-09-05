import {Body, Controller, Delete, Get, Param, Patch, Post, UseGuards} from "@nestjs/common";
import {JwtAuthGuard} from "@app/auth/guards/jwt-auth.guard";
import {OrmController} from "@core/module/database/util/orm.controller";
import {PapeisService} from "@app/modules/papeis/services/papeis.service";
import {CreatePapelDto} from "@app/modules/papeis/dtos/create-papel.dto";
import {UpdatePapelDto} from "@app/modules/papeis/dtos/update-papel.dto";


@Controller('papeis')
@UseGuards(JwtAuthGuard)
export class PapeisController extends OrmController{
    constructor(private readonly papeisService: PapeisService) {
        super();
    }

    @Get()
    findAll() {
        return this.withTransaction( ()=>  this.papeisService.findAll());
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.withTransaction(()=> this.papeisService.findOne(+id));
    }



    @Post()
    create(@Body() createPapelDto: CreatePapelDto) {
        return this.withTransaction(()=> this.papeisService.create(createPapelDto));
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updatePapelDto: UpdatePapelDto) {
        return this.withTransaction(()=> this.papeisService.update(+id, updatePapelDto));
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.withTransaction(()=> this.papeisService.remove(+id));
    }

    @Post(':id/telas/:telaId')
    addTelaPermissao(@Param('id') id: string, @Param('telaId') telaId: string) {
        return this.withTransaction(()=> this.papeisService.addTelaPermissao(+id, +telaId));
    }

    @Delete(':id/telas/:telaId')
    removeTelaPermissao(@Param('id') id: string, @Param('telaId') telaId: string) {
        return this.withTransaction(()=> this.papeisService.removeTelaPermissao(+id, +telaId));
    }

    @Get(':id/permissoes')
    getPermissoesByPapel(@Param('id') id: string) {
        return this.withTransaction(()=> this.papeisService.getPermissoesByPapel(+id));
    }
}
