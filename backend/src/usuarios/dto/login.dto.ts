import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'Ingresa tu usuario' })
  usuario: string;

  @IsString()
  @IsNotEmpty({ message: 'Ingresa tu contraseña' })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Falta el identificador del captcha' })
  captchaId: string;

  @IsNumber({}, { message: 'La respuesta del captcha debe ser un número' })
  captchaRespuesta: number;
}