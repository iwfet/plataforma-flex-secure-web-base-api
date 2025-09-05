import {Injectable, OnModuleInit} from '@nestjs/common';
import {ConfigService} from '@nestjs/config';
import {DataSource} from 'typeorm';
import {AppLogger} from "@core/util/logger/logger.service";
import {PapelEntity} from "@app/modules/papeis/entities/papel.entity";
import {UsuarioEntity} from "@app/modules/usuarios/entities/usuario.entity";
import {TelaEntity} from "@app/modules/telas/entities/tela.entity";
import {EndpointTelaEntity, HttpMethod} from "@app/modules/endpoint-telas/entities/endpoint-tela.entity";
import {UsuarioPapelEntity} from "@app/modules/usuario-papel/entities/usuario-papel.entity";
import {PapelPermissaoTelaEntity} from "@app/modules/papel-permissao-tela/entities/papel-permissao-tela.entity";
import * as bcrypt from "bcrypt";

@Injectable()
export class DatabaseBootstrapService implements OnModuleInit {
    private static hasRun = false;
    private readonly logger = new AppLogger(DatabaseBootstrapService.name);

    constructor(
        private readonly dataSource: DataSource,
        private readonly configService: ConfigService,
    ) {
    }

    /**
     * Método executado uma vez quando o módulo é inicializado.
     * Orquestra todas as tarefas de setup do banco de dados.
     */
    async onModuleInit(): Promise<void> {
        if (DatabaseBootstrapService.hasRun) {
            return;
        }
        DatabaseBootstrapService.hasRun = true;

        this.logger.log('🔗 Conexão com o banco estabelecida. Iniciando setup e verificação de seeds...');
        await this.runInitialSeed(); // Executa o povoamento do banco

        this.logger.log('🚀 Setup do banco de dados concluído com sucesso!');
    }


    // --- NOVO MÉTODO PARA POVOAMENTO INICIAL (SEED) ---

    private async runInitialSeed() {
        const queryRunner = this.dataSource.createQueryRunner();

        // Verificação de segurança: só executa se o banco estiver vazio
        const papelRepo = queryRunner.manager.getRepository(PapelEntity);
        const count = await papelRepo.count();

        if (count > 0) {
            this.logger.log('🌱 Banco de dados já populado. Pulando o seed inicial.');
            return;
        }

        this.logger.log('🌱 Banco de dados vazio. Executando o seed inicial...');

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Repositórios
            const usuarioRepo = queryRunner.manager.getRepository(UsuarioEntity);
            const papelRepo = queryRunner.manager.getRepository(PapelEntity);
            const telaRepo = queryRunner.manager.getRepository(TelaEntity);
            const endpointTelaRepo = queryRunner.manager.getRepository(EndpointTelaEntity);
            const usuarioPapelRepo = queryRunner.manager.getRepository(UsuarioPapelEntity);
            const papelPermissaoRepo = queryRunner.manager.getRepository(PapelPermissaoTelaEntity);

            // 1. Criar papéis básicos
            this.logger.log('Criando papéis básicos...');
            const adminPapel = await papelRepo.save({
                nomePapel: 'Administrador',
                descricao: 'Acesso completo ao sistema',
            });

            const operadorPapel = await papelRepo.save({
                nomePapel: 'Operador',
                descricao: 'Acesso limitado a operações básicas',
            });

            const visualizadorPapel = await papelRepo.save({
                nomePapel: 'Visualizador',
                descricao: 'Acesso apenas para visualização',
            });


            // 2. Criar telas básicas
            this.logger.log('Criando telas básicas...');
            const telaDashboard = await telaRepo.save({
                nomeTela: 'Dashboard',
                path: '/dashboard',
                descricao: 'Painel principal',
                ativo: true,
                ordem: 1,
                icone: 'dashboard' // Adicionando ícone
            });

            const telaUsuarios = await telaRepo.save({
                nomeTela: 'Usuários',
                path: '/usuarios',
                descricao: 'Gerenciamento de usuários',
                ativo: true,
                ordem: 2,
                icone: 'users' // Adicionando ícone
            });

            const telaPapeis = await telaRepo.save({
                nomeTela: 'Papéis',
                path: '/papeis',
                descricao: 'Gerenciamento de papéis',
                ativo: true,
                ordem: 3,
                icone: 'shield' // Adicionando ícone
            });

            const telaTelas = await telaRepo.save({
                nomeTela: 'Telas',
                path: '/telas',
                descricao: 'Gerenciamento de telas',
                ativo: true,
                ordem: 4,
                icone: 'layout' // Adicionando ícone
            });

            const telaRelatorios = await telaRepo.save({
                nomeTela: 'Relatórios',
                path: '/relatorios',
                descricao: 'Relatórios do sistema',
                ativo: true,
                ordem: 5,
                icone: 'chart-bar' // Adicionando ícone
            });

            const telaDispositivos = await telaRepo.save({
                nomeTela: "Dispositivos Conectados",
                path: "/device-sessions",
                descricao: "Gerenciamento de dispositivos conectados",
                ativo: true,
                ordem: 3,
                icone: "smartphone" // Lucide icon
            });


            const subtelaCriarUsuario = await telaRepo.save({
                nomeTela: 'Alterar senha usuario',
                path: '/usuarios/change-password/:id',
                descricao: 'Alterar senha usuario',
                ativo: true,
                ordem: 1,
                telaPaiId: telaUsuarios.id,
                icone: 'user-plus' // Adicionando ícone
            });

            const subtelaCriarPapel = await telaRepo.save({
                nomeTela: 'Criar Papel',
                path: '/papeis/novo',
                descricao: 'Criar novo papel',
                ativo: true,
                ordem: 1,
                telaPaiId: telaPapeis.id,
                icone: 'plus-circle' // Adicionando ícone
            });

            const subtelaEditarPapel = await telaRepo.save({
                nomeTela: 'Editar Papel',
                path: '/papeis/editar/:id',
                descricao: 'Editar papéis existentes',
                ativo: true,
                ordem: 2,
                telaPaiId: telaPapeis.id,
                icone: 'edit' // Adicionando ícone
            });

            const telaConfiguracoes = await telaRepo.save({
                nomeTela: 'Configurações',
                path: '/configuracoes',
                descricao: 'Configurações do sistema',
                ativo: true,
                ordem: 6,
                icone: 'settings' // Lucide icon
            });

            const telaPerfil = await telaRepo.save({
                nomeTela: 'Perfil',
                path: '/perfil',
                descricao: 'Perfil do usuário',
                ativo: true,
                ordem: 7,
                icone: 'user' // Lucide icon
            });

// Notifications screen
            const telaNotificacoes = await telaRepo.save({
                nomeTela: 'Notificações',
                path: '/notificacoes',
                descricao: 'Centro de notificações',
                ativo: true,
                ordem: 8,
                icone: 'bell' // Lucide icon
            });

// Audit logs screen
            const telaLogs = await telaRepo.save({
                nomeTela: 'Logs de Auditoria',
                path: '/logs',
                descricao: 'Registros de auditoria do sistema',
                ativo: true,
                ordem: 9,
                icone: 'file-text' // Lucide icon
            });

// Help/Documentation screen
            const telaAjuda = await telaRepo.save({
                nomeTela: 'Ajuda',
                path: '/ajuda',
                descricao: 'Documentação e ajuda do sistema',
                ativo: true,
                ordem: 10,
                icone: 'help-circle' // Lucide icon
            });

// Sub-screens for Configuration
            const subtelaGeral = await telaRepo.save({
                nomeTela: 'Geral',
                path: '/configuracoes/geral',
                descricao: 'Configurações gerais',
                ativo: true,
                ordem: 1,
                telaPaiId: telaConfiguracoes.id,
                icone: 'sliders' // Lucide icon
            });

            const subtelaEmail = await telaRepo.save({
                nomeTela: 'Email',
                path: '/configuracoes/email',
                descricao: 'Configurações de email',
                ativo: true,
                ordem: 2,
                telaPaiId: telaConfiguracoes.id,
                icone: 'mail' // Lucide icon
            });

            const subtelaSeguranca = await telaRepo.save({
                nomeTela: 'Segurança',
                path: '/configuracoes/seguranca',
                descricao: 'Configurações de segurança',
                ativo: true,
                ordem: 3,
                telaPaiId: telaConfiguracoes.id,
                icone: 'lock' // Lucide icon
            });

// Sub-screens for Reports
            const subtelaRelatorioUsuarios = await telaRepo.save({
                nomeTela: 'Relatório de Usuários',
                path: '/relatorios/usuarios',
                descricao: 'Relatório de atividades dos usuários',
                ativo: true,
                ordem: 1,
                telaPaiId: telaRelatorios.id,
                icone: 'user-check' // Lucide icon
            });

            const subtelaRelatorioAcessos = await telaRepo.save({
                nomeTela: 'Relatório de Acessos',
                path: '/relatorios/acessos',
                descricao: 'Relatório de acessos ao sistema',
                ativo: true,
                ordem: 2,
                telaPaiId: telaRelatorios.id,
                icone: 'log-in' // Lucide icon
            });


            // 3. Criar endpoints para as telas
            this.logger.log('Criando endpoints para as telas...');
            const endpoints = [
                // Dashboard
                {
                    tela: telaDashboard,
                    endpoint: '/api/v1/dashboard',
                    method: HttpMethod.GET,
                    description: 'Obter dados do dashboard'
                },

                // Usuários
                {
                    tela: telaUsuarios,
                    endpoint: '/api/v1/usuarios',
                    method: HttpMethod.GET,
                    description: 'Listar todos os usuários'
                },
                {
                    tela: telaUsuarios,
                    endpoint: '/api/v1/usuarios/:id',
                    method: HttpMethod.GET,
                    description: 'Obter detalhes de um usuário específico'
                },
                {
                    tela: telaUsuarios,
                    endpoint: '/api/v1/usuarios',
                    method: HttpMethod.POST,
                    description: 'Criar novo usuário'
                },
                {
                    tela: telaUsuarios,
                    endpoint: '/api/v1/usuarios/:id',
                    method: HttpMethod.PATCH,
                    description: 'Atualizar dados do usuário'
                },
                {
                    tela: telaUsuarios,
                    endpoint: '/api/v1/usuarios/:id',
                    method: HttpMethod.DELETE,
                    description: 'Remover usuário'
                },

                // Papéis
                {
                    tela: telaPapeis,
                    endpoint: '/api/v1/papeis',
                    method: HttpMethod.GET,
                    description: 'Listar todos os papéis'
                },
                {
                    tela: telaPapeis,
                    endpoint: '/api/v1/papeis/:id',
                    method: HttpMethod.GET,
                    description: 'Obter detalhes de um papel específico'
                },
                {
                    tela: telaPapeis,
                    endpoint: '/api/v1/papeis',
                    method: HttpMethod.POST,
                    description: 'Criar novo papel'
                },
                {
                    tela: telaPapeis,
                    endpoint: '/api/v1/papeis/:id',
                    method: HttpMethod.PATCH,
                    description: 'Atualizar papel'
                },
                {
                    tela: telaPapeis,
                    endpoint: '/api/v1/papeis/:id',
                    method: HttpMethod.DELETE,
                    description: 'Remover papel'
                },
                {
                    tela: telaPapeis,
                    endpoint: '/api/v1/papeis/:id/telas/:telaId',
                    method: HttpMethod.POST,
                    description: 'Adicionar permissão de tela a um papel'
                },
                {
                    tela: telaPapeis,
                    endpoint: '/api/v1/papeis/:id/telas/:telaId',
                    method: HttpMethod.DELETE,
                    description: 'Remover permissão de tela de um papel'
                },

                // Telas
                {
                    tela: telaTelas,
                    endpoint: '/api/v1/telas',
                    method: HttpMethod.GET,
                    description: 'Listar todas as telas'
                },
                {
                    tela: telaTelas,
                    endpoint: '/api/v1/telas/:id',
                    method: HttpMethod.GET,
                    description: 'Obter detalhes de uma tela específica'
                },
                {
                    tela: telaTelas,
                    endpoint: '/api/v1/telas',
                    method: HttpMethod.POST,
                    description: 'Criar nova tela'
                },
                {
                    tela: telaTelas,
                    endpoint: '/api/v1/telas/:id',
                    method: HttpMethod.PATCH,
                    description: 'Atualizar tela'
                },
                {
                    tela: telaTelas,
                    endpoint: '/api/v1/telas/:id',
                    method: HttpMethod.DELETE,
                    description: 'Remover tela'
                },
                {
                    tela: telaTelas,
                    endpoint: '/api/v1/telas/:id/endpoints',
                    method: HttpMethod.POST,
                    description: 'Adicionar endpoint a uma tela'
                },
                {
                    tela: telaTelas,
                    endpoint: '/api/v1/telas/:id/endpoints/:endpointId',
                    method: HttpMethod.DELETE,
                    description: 'Remover endpoint de uma tela'
                },

                // Relatórios
                {
                    tela: telaRelatorios,
                    endpoint: '/api/v1/relatorios',
                    method: HttpMethod.GET,
                    description: 'Listar todos os relatórios disponíveis'
                },
                {
                    tela: telaRelatorios,
                    endpoint: '/api/v1/relatorios/:id',
                    method: HttpMethod.GET,
                    description: 'Gerar um relatório específico'
                },
                {
                    endpoint: "/api/v1/device-sessions",
                    method: HttpMethod.GET,
                    description: "Listar dispositivos ativos",
                    tela: telaDispositivos,
                    telaId: telaDispositivos.id,
                },
                {
                    endpoint: "/api/v1/device-sessions/all",
                    method: HttpMethod.GET,
                    description: "Listar todos os dispositivos",
                    tela: telaDispositivos,
                    telaId: telaDispositivos.id,
                },
                {
                    endpoint: "/api/v1/device-sessions/:deviceId",
                    method: HttpMethod.DELETE,
                    description: "Revogar acesso de dispositivo",
                    tela: telaDispositivos,
                    telaId: telaDispositivos.id,
                }

            ];

            for (const endpoint of endpoints) {
                await endpointTelaRepo.save({
                    endpoint: endpoint.endpoint,
                    method: endpoint.method,
                    description: endpoint.description,
                    tela: endpoint.tela,
                    telaId: endpoint.tela.id,
                });
            }

            // 4. Criar permissões para os papéis
            this.logger.log('Criando permissões para os papéis...');

            // Administrador tem acesso a todas as telas
            const allTelas = [telaDashboard, telaUsuarios, telaPapeis, telaTelas, telaRelatorios];
            for (const tela of allTelas) {
                await papelPermissaoRepo.save({
                    papel: adminPapel,
                    tela: tela,
                });
            }

            // Operador tem acesso ao dashboard, usuários e relatórios
            const operadorTelas = [telaDashboard, telaUsuarios, telaRelatorios];
            for (const tela of operadorTelas) {
                await papelPermissaoRepo.save({
                    papel: operadorPapel,
                    tela: tela,
                });
            }

            // Visualizador tem acesso apenas ao dashboard e relatórios
            const visualizadorTelas = [telaDashboard, telaRelatorios];
            for (const tela of visualizadorTelas) {
                await papelPermissaoRepo.save({
                    papel: visualizadorPapel,
                    tela: tela,
                });
            }

            // 5. Criar usuário admin
            this.logger.log('Criando usuário admin...');
            const hashedPassword = await bcrypt.hash('admin123', 10);

            const adminUser = await usuarioRepo.save({
                nomeUsuario: 'Administrador',
                email: 'admin@sistema.com',
                senha: hashedPassword,
                ativo: true,
                admin: true,
            });

            // Associar usuário admin ao papel de administrador
            await usuarioPapelRepo.save({
                usuario: adminUser,
                papel: adminPapel,
            });

            // 6. Criar usuário operador
            this.logger.log('Criando usuário operador...');
            const operadorUser = await usuarioRepo.save({
                nomeUsuario: 'Operador',
                email: 'operador@sistema.com',
                senha: await bcrypt.hash('operador123', 10),
                ativo: true,
                admin: false,
            });

            // Associar usuário operador ao papel de operador
            await usuarioPapelRepo.save({
                usuario: operadorUser,
                papel: operadorPapel,
            });

            // 7. Criar usuário visualizador
            this.logger.log('Criando usuário visualizador...');
            const visualizadorUser = await usuarioRepo.save({
                nomeUsuario: 'Visualizador',
                email: 'visualizador@sistema.com',
                senha: await bcrypt.hash('visualizador123', 10),
                ativo: true,
                admin: false,
            });

            // Associar usuário visualizador ao papel de visualizador
            await usuarioPapelRepo.save({
                usuario: visualizadorUser,
                papel: visualizadorPapel,
            });

            await queryRunner.commitTransaction();
            this.logger.log('Seeds executados com sucesso!');
        } catch (error) {
            await queryRunner.rollbackTransaction();
            console.error('Erro ao executar seeds:', error);
            throw error;
        } finally {
            await queryRunner.release();
        }
    }
}