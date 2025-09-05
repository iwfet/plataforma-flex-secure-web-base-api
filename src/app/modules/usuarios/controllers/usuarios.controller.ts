import {JwtAuthGuard} from "@app/auth/guards/jwt-auth.guard";
import {CreateUsuarioDto} from "@app/modules/usuarios/dtos/create-usuario.dto";
import {UpdateUsuarioDto} from "@app/modules/usuarios/dtos/update-usuario.dto";
import {UsuariosService} from "@app/modules/usuarios/services/usuarios.service";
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
} from '@nestjs/common';


@Controller('usuarios')
@UseGuards(JwtAuthGuard)
export class UsuariosController extends  OrmController{
    constructor(private readonly usuariosService: UsuariosService) {
        super()
    }

    @Get()
    findAll() {
        return this.withTransaction( ()=>  this.usuariosService.findAll());
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.withTransaction( ()=>  this.usuariosService.findOne(+id));
    }

    @Post()
    create(@Body() createUsuarioDto: CreateUsuarioDto) {
        return this.withTransaction( ()=>  this.usuariosService.create(createUsuarioDto));
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateUsuarioDto: UpdateUsuarioDto) {
        return this.withTransaction( ()=>  this.usuariosService.update(+id, updateUsuarioDto));
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.withTransaction( ()=>  this.usuariosService.remove(+id));
    }

    @Post(':id/change-password')
    changePassword(
        @Param('id') id: string,
        @Body('newPassword') newPassword: string,
    ) {
        return this.withTransaction( ()=>  this.usuariosService.changePassword(+id, newPassword));
    }
}
