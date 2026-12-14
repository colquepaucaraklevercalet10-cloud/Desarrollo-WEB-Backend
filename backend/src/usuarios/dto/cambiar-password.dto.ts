import { IsNotEmpty, IsString } from 'class-validator';

export class CambiarPasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'Ingresa tu contraseña actual' })
  passActual: string;

  @IsString()
  @IsNotEmpty({ message: 'Ingresa la nueva contraseña' })
  passNueva: string;
}