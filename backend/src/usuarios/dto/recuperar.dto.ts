import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SolicitarRecuperacionDto {
  @IsEmail({}, { message: 'Ingresa un correo válido' })
  correo: string;
}

export class RestablecerPasswordDto {
  @IsEmail({}, { message: 'Ingresa un correo válido' })
  correo: string;

  @IsString()
  @IsNotEmpty({ message: 'Ingresa el código de verificación' })
  codigo: string;

  @IsString()
  @IsNotEmpty({ message: 'Ingresa la nueva contraseña' })
  nuevaPassword: string;
}