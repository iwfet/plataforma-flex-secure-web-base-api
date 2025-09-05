import { IsNotEmpty, IsNumber } from 'class-validator';

export class AtribuirPapelDto {
  @IsNotEmpty({ message: 'ID do usuário é obrigatório' })
  @IsNumber({}, { message: 'ID do usuário deve ser um número' })
  usuarioId: number;

  @IsNotEmpty({ message: 'ID do papel é obrigatório' })
  @IsNumber({}, { message: 'ID do papel deve ser um número' })
  papelId: number;
}