import {
  IsString,
  IsNumber,
  IsNotEmpty,
  IsArray,
  IsOptional,
  IsPositive,
  Min,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ItemPedidoDto {
  @IsOptional()
  @IsNumber()
  productoId?: number;

  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsNumber()
  @Min(1, { message: 'La cantidad debe ser al menos 1' })
  cantidad: number;

  @IsNumber()
  @IsPositive()
  costoUnitario: number;

  @IsNumber()
  @IsPositive()
  subtotal: number;
}

export class CreatePedidoDto {
  @IsString()
  @IsNotEmpty({ message: 'El laboratorio es obligatorio' })
  laboratorio: string;

  @IsOptional()
  @IsString()
  observacion?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'El pedido debe tener al menos un producto' })
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  items: ItemPedidoDto[];
}