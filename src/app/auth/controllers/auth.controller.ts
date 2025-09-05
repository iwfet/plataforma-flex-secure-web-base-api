import {Body, Controller, Delete, Get, HttpCode, Param, Post, Request, UseGuards} from '@nestjs/common';
import {AuthService} from '../services/auth.service';
import {LoginDto} from '../dtos/login.dto';
import {RegisterDto} from '../dtos/register.dto';
import {Public} from '../decorators/public.decorator';
import {JwtAuthGuard} from '../guards/jwt-auth.guard';
import {PasswordResetRequestDto} from "@app/modules/password-reset/dtos/password-reset-request.dto";
import {PasswordResetDto} from "@app/modules/password-reset/dtos/password-reset.dto";
import {AllowAccess} from "@app/auth/decorators/allow-access.decorator";
import {OrmController} from "@core/module/database/util/orm.controller";

@Controller('auth')
export class AuthController extends OrmController {
    constructor(private readonly authService: AuthService
    ) {
        super();
    }

    @Public()
    @Post('login')
    @HttpCode(200)
    async login(@Body() loginDto: LoginDto) {
        return this.withTransaction(()=>this.authService.login(loginDto) )
    }


    @Public()
    @Post('register')
    async register(@Body() registerDto: RegisterDto) {
        return this.withTransaction(()=>this.authService.register(registerDto))
    }

    @Public()
    @Post('refresh')
    async refreshToken(
        @Body('refreshToken') token: string,
        @Body('deviceId') deviceId?: string,
    ) {
        return this.withTransaction(()=> this.authService.refreshToken(token, deviceId))
    }

    @UseGuards(JwtAuthGuard)
    @Post('logout')
    async logout(@Body('refreshToken') token: string, @Request() req) {
        return this.withTransaction(()=> this.authService.logout(token, req.user.id, req.user.deviceId));
    }

    @Public()
    @Post('password-reset/request')
    async requestPasswordReset(@Body() resetRequestDto: PasswordResetRequestDto) {
        return this.withTransaction(()=> this.authService.solicitarResetSenha(resetRequestDto));
    }

    @Public()
    @Post('password-reset/reset')
    async resetPassword(@Body() resetDto: PasswordResetDto) {
        return this.withTransaction(()=> this.authService.resetarSenha(resetDto));
    }

    @Public()
    @Get('password-reset/verify/:token')
    async verifyToken(@Param('token') token: string) {
        return this.withTransaction(()=> this.authService.verificarToken(token));
    }

    @UseGuards(JwtAuthGuard)
    @Delete('device/:deviceId')
    async revokeDevice(@Request() req, @Param('deviceId') deviceId: string) {
        return this.withTransaction(()=> this.authService.revogarAcessoDispositivo(req.user.id, deviceId));
    }


    @AllowAccess()
    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getProfile(@Request() req) {
        return req.user;
    }
}
