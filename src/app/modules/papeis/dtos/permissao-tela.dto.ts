import { Expose } from 'class-transformer';

export class PermissaoTelaDto {
    @Expose()
    telaId: number;

    @Expose()
    nomeTela: string;

    @Expose()
    path: string;

    @Expose()
    icone: string | null;
}