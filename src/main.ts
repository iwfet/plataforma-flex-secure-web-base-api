import {NestFactory} from '@nestjs/core';
import {ConfigService} from '@nestjs/config';

import {FastifyAdapter, NestFastifyApplication,} from '@nestjs/platform-fastify';

import {ValidationPipe, VersioningType} from "@nestjs/common";
import {AppLogger} from "@core/util/logger/logger.service";
import {AppModule} from "@app/app.module";


async function startserver() {
    const logger = new AppLogger('Application');
    const app = await NestFactory.create<NestFastifyApplication>(
        AppModule,
        new FastifyAdapter(),
    );

    const config = app.get(ConfigService);

    app.setGlobalPrefix('api');
    app.useGlobalPipes(
        new ValidationPipe({
            stopAtFirstError: true,
            whitelist: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        }),
    );

    app.enableVersioning({
        type: VersioningType.URI,
        defaultVersion: '1',
    });

    const corsOrigins = config.get<string>('FRONTEND_URL');
    const allowedOrigins = corsOrigins ? corsOrigins.split(',') : [];


    app.enableCors({
        origin: allowedOrigins,
        credentials: true,
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        allowedHeaders: 'Content-Type, Accept, Authorization, X-Device-Id'
    });


    const port = +config.get('SERVER_PORT', 5000);
    const host = config.get('SERVER_HOST', "0.0.0.0");
    await app.listen({port, host});

    logger.log(`Servidor iniciado com sucesso na porta ${port}`);
}

startserver();
