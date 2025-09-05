export class Tela {
    id: number;
    nomeTela: string;
    path: string;
    descricao?: string;
    ativo: boolean;
    ordem: number;
    icone?: string;
    telaPaiId?: number | null;
    subtelas?: Tela[];
}
