import {RefreshTokenEntity} from "@app/modules/refresh-tokens/entities/refresh-token.entity";
import RefreshTokenRepository from "@app/modules/refresh-tokens/repositories/refresh-token.repository";
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [TypeOrmModule.forFeature([RefreshTokenEntity])],
    providers: [RefreshTokenRepository],
    exports: [RefreshTokenRepository],
})
export class RefreshTokensModule {}
