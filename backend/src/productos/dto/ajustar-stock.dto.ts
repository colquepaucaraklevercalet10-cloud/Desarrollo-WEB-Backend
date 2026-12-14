import { IsNumber } from 'class-validator';

export class AjustarStockDto {
  @IsNumber({}, { message: 'La cantidad debe ser un número' })
  cantidad: number;
}