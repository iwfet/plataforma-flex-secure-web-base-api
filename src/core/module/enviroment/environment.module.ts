import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { join } from 'path';


export const IS_DEVELOPMENT = process.env.NODE_ENV !== 'production';
export const APP_ROOT_PATH = join(__dirname, '../../../');
export const APP_VIEWS_PATH = join(APP_ROOT_PATH, 'views');

@Module({
    imports: [
        ConfigModule.forRoot({
            envFilePath: ['.env.local', '.env'],
            cache: false,
            isGlobal: true,
        }),
    ],
    exports: [ConfigModule],
})
export class EnvironmentModule {}
