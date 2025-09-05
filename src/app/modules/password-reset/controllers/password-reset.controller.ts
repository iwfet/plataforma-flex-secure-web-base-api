import {Public} from "@app/auth/decorators/public.decorator";
import {JwtAuthGuard} from "@app/auth/guards/jwt-auth.guard";
import {PasswordResetRequestDto} from "@app/modules/password-reset/dtos/password-reset-request.dto";
import {PasswordResetDto} from "@app/modules/password-reset/dtos/password-reset.dto";
import {PasswordResetService} from "@app/modules/password-reset/services/password-reset.service";
import {OrmController} from "@core/module/database/util/orm.controller";
import {Body, Controller, Get, Param, Post, Req, UseGuards} from "@nestjs/common";


@Controller('password-reset')
export class PasswordResetController extends  OrmController{
    constructor(private readonly passwordResetService: PasswordResetService) {
        super()
    }

    @Public()
    @Post('request')
    async solicitarResetSenha(@Body() solicitacaoDto: PasswordResetRequestDto) {
        return this.withTransaction(()=> this.passwordResetService.solicitarResetSenha(solicitacaoDto));
    }

    @Public()
    @Post('reset')
    async resetarSenha(@Body() resetSenhaDto: PasswordResetDto) {
        return this.withTransaction(()=> this.passwordResetService.resetarSenha(resetSenhaDto));
    }

    @Public()
    @Get('verify/:token')
    async verificarToken(@Param('token') token: string) {
        return this.withTransaction(()=> this.passwordResetService.verificarToken(token));
    }

    @UseGuards(JwtAuthGuard)
    @Get('tentativas')
    async listarTentativasReset(@Req() req) {
        return this.withTransaction(()=> this.passwordResetService.listarTentativasReset(req.user.id));
    }
}
