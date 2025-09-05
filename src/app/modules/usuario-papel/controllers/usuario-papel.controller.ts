import {JwtAuthGuard} from "@app/auth/guards/jwt-auth.guard";
import {UsuarioPapelService} from "@app/modules/usuario-papel/services/usuario-papel.service";
import {OrmController} from "@core/module/database/util/orm.controller";
import {
    Controller, 
    Get, 
    Post, 
    Delete, 
    Param, 
    UseGuards,
    HttpCode,
    Body 
  } from '@nestjs/common';

  import { AtribuirPapelDto } from '../dtos/atribuir-papel.dto';
  
  @Controller('usuario-papel')
  @UseGuards(JwtAuthGuard)
  export class UsuarioPapelController extends  OrmController{
    constructor(
      private readonly usuarioPapelService: UsuarioPapelService,
    ) {
        super();
    }
  
    @Post('atribuir')
    @HttpCode(200)
    atribuirPapelBody(@Body() dto: AtribuirPapelDto) {
        return this.withTransaction( ()=>  this.usuarioPapelService.atribuirPapel(dto.usuarioId, dto.papelId));
    }
  
    @Post(':usuarioId/papel/:papelId')
    @HttpCode(200)
    atribuirPapel(
      @Param('usuarioId') usuarioId: string,
      @Param('papelId') papelId: string,
    ) {
        return this.withTransaction( ()=>  this.usuarioPapelService.atribuirPapel(+usuarioId, +papelId));
    }
  
    @Delete(':usuarioId/papel')
    @HttpCode(200)
    removerPapel(@Param('usuarioId') usuarioId: number) {
        return this.withTransaction( ()=>  this.usuarioPapelService.removerPapel(+usuarioId));
    }
  
    @Get('usuarios/:papelId')
    listarUsuariosPorPapel(@Param('papelId') papelId: string) {
        return this.withTransaction( ()=>  this.usuarioPapelService.listarUsuariosPorPapel(+papelId));
    }
  
    @Get('papel/:usuarioId')
    buscarPapelUsuario(@Param('usuarioId') usuarioId: string) {
        return this.withTransaction( ()=>  this.usuarioPapelService.buscarPapelUsuario(+usuarioId));
    }
  
    @Get()
    listarTodos() {
        return this.withTransaction( ()=>  this.usuarioPapelService.listarTodos());
    }
  }