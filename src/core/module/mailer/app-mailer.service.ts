import {AppMailForm, SimpleAlertPayload} from "@core/constants/interfaces";
import {IS_DEVELOPMENT} from "@core/module/enviroment/environment.module";
import {BaseError} from "@core/util/errors/BaseError";
import {MailerService} from '@nestjs-modules/mailer';
import {Injectable} from '@nestjs/common';
import {ConfigService} from '@nestjs/config';


@Injectable()
export class AppMailerService {
    private  to : string
    constructor(
        private readonly mailerService: MailerService,
        private readonly config: ConfigService,
    ) {
        this.to = config.get<string>(
            'EMAIL_SERVIDOR_INICIADO_DESTINATARIO',
            'joao.claro@arcom.com.br',
        )
    }

    public async sendSimpleAlert(payload: SimpleAlertPayload): Promise<void> {
        await this.sendMail({
            to: this.to,
            subject: payload.subject,
            template: 'application-error',
            params: {
                mensagem: payload.text,
                error: payload.text,
                stack: payload.text,
            },
        });
    }

    public async sendMailError(error: BaseError) {
        await this.sendMail({
            to: this.to,
            subject: 'Erro interno',
            template: 'application-error',
            params: {
                mensagem: error?.message,
                error: JSON.stringify(error, null, 2),
                stack: error?.stack,
            },
        });
    }

    public async sendMailServidorIniciado(port: number) {
        if (IS_DEVELOPMENT) return;

        await this.sendMail({
            to: this.to,
            subject: 'SERVIDOR INICIADO COM SUCESSO',
            template: 'application-started',
            params: {
                port: `${port}`,
            },
        });
    }

    public async sendMailErroCron(
        subject: string,
        message: string,
    ): Promise<void> {
        await this.sendMail({
            to: this.to,
            subject: subject,
            template: 'application-error',
            params: {
                mensagem: message,
            },
        });
    }

    public async sendFileCleanupReport(fileNames: string[]): Promise<void> {
        const today = new Date().toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });

        await this.sendMail({
            to: this.config.get<string>(
                'EMAIL_SERVIDOR_INICIADO_DESTINATARIO',
                'joao.claro@arcom.com.br',
            ),
            subject: `✅ Relatório de Limpeza de Arquivos - ${today}`,
            template: 'file-cleanup-report',
            params: {
                date: today,
                files_count: fileNames.length,
                file_names: fileNames,
            },
        });
    }



    public async sendPasswordResetEmail(email: string, token: string, nomeUsuario: string): Promise<void> {
        const frontendUrl = this.config.get<string>('FRONTEND_URL', 'http://localhost:8080');
        const resetLink = `${frontendUrl}/reset-password/${token}`;

        await this.sendMail({
            to: email,
            subject: 'Redefinição de Senha',
            template: 'password-reset',
            params: {
                nomeUsuario,
                token,
                resetLink,
            },
        });
    }

    private async sendMail(form: AppMailForm) {
        const subject = this.getSubject(form.subject);

        await this.mailerService.sendMail({
            ...(form.from ? {from: form.from} : {}),
            to: form.to,
            subject,
            template: form.template,
            context: form.params,
        });
    }

    private getSubject(subject: string) {
        return `${IS_DEVELOPMENT ? '[AUTO-SYNC-ENGINE DEVLOPMENT] -- ' : '[AUTO-SYNC-ENGINE] -- '} ${subject}`;
    }
}
