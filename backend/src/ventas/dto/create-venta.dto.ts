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

export class ItemVentaDto {
  @IsNumber()
  productoId: number;

  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsNumber()
  @Min(1, { message: 'La cantidad debe ser al menos 1' })
  cantidad: number;

  @IsNumber()
  @IsPositive()
  precio: number;

  @IsNumber()
  @IsPositive()
  subtotal: number;
}

export class CreateVentaDto {
  @IsOptional()
  @IsNumber()
  usuarioId?: number;

  @IsString()
  @IsNotEmpty({ message: 'El nombre del vendedor es obligatorio' })
  vendedor: string;

  @IsOptional()
  @IsString()
  turno?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'La venta debe tener al menos un producto' })
  @ValidateNested({ each: true })
  @Type(() => ItemVentaDto)
  items: ItemVentaDto[];
}