import {
  IsString,
  IsNumber,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsIn,
  IsPositive,
  Min,
  Length,
} from 'class-validator';

export class CreateProductoDto {
  @IsString({ message: 'El nombre debe ser texto' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @Length(2, 100, { message: 'El nombre debe tener entre 2 y 100 caracteres' })
  nombre: string;

  @IsString()
  @IsIn(['medicamentos', 'insumos'], {
    message: 'El tipo debe ser medicamentos o insumos',
  })
  tipo: string;

  @IsString({ message: 'El laboratorio debe ser texto' })
  @IsNotEmpty({ message: 'El laboratorio es obligatorio' })
  laboratorio: string;

  @IsString({ message: 'La presentación debe ser texto' })
  @IsNotEmpty({ message: 'La presentación es obligatoria' })
  presentacion: string;

  @IsString({ message: 'La concentración debe ser texto' })
  @IsNotEmpty({ message: 'La concentración es obligatoria' })
  concentracion: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El precio debe ser numérico' })
  @IsPositive({ message: 'El precio debe ser mayor a 0' })
  precio: number;

  @IsNumber({}, { message: 'El stock debe ser un número' })
  @Min(0, { message: 'El stock no puede ser negativo' })
  stock: number;

  @IsString()
  @IsNotEmpty({ message: 'La fecha de vencimiento es obligatoria' })
  vencimiento: string;

  @IsOptional()
  @IsBoolean()
  visibleCatalogo?: boolean;

  @IsOptional()
  @IsString()
  imagen?: string;

  
}