import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import {APP_ROOT_PATH} from "@core/module/enviroment/environment.module";
import * as path from "node:path";
import * as fs from "node:fs";

@Injectable()
export class SqlService implements OnModuleInit {
    private readonly logger = new Logger(SqlService.name);
    private readonly queryCache = new Map<string, string>();

    async onModuleInit(): Promise<void> {
        this.logger.log('Iniciando carregamento de arquivos SQL...');
        const baseDir = path.join(APP_ROOT_PATH,'sql');
        await this.loadQueriesFromDirectory(baseDir);
        this.logger.log(`${this.queryCache.size} queries SQL carregadas com sucesso.`);
    }

    getSql(queryName: string): string {
        const sql = this.queryCache.get(queryName);
        if (!sql) {
            throw new NotFoundException(`Consulta SQL '${queryName}' não foi encontrada no cache.`);
        }
        return sql;
    }

    private async loadQueriesFromDirectory(directory: string, baseDir: string = directory): Promise<void> {
        try {
            const files = await fs.promises.readdir(directory, { withFileTypes: true });

            for (const file of files) {
                const fullPath = path.join(directory, file.name);
                if (file.isDirectory()) {
                    await this.loadQueriesFromDirectory(fullPath, baseDir); // Continua a recursão
                } else if (file.isFile() && file.name.endsWith('.sql')) {
                    const queryContent = await fs.promises.readFile(fullPath, 'utf8');

                    // Gera o nome da query com base no caminho relativo (suporta subpastas)
                    const queryName = path.relative(baseDir, fullPath)
                        .replace(/\\/g, '/') // Normaliza para barras de um só tipo (Windows)
                        .replace(/\//g, '.') // Substitui barras por pontos
                        .replace('.sql', ''); // Remove a extensão

                    this.queryCache.set(queryName, queryContent);
                }
            }
        } catch (error) {
            this.logger.error(`Falha ao ler o diretório de queries: ${directory}`, error.stack);
            throw error;
        }
    }

}