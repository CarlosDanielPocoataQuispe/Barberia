//req 6 validaciones de login, registro y recuperacion
import { IsEmail, IsNotEmpty, IsString, Length, Matches, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'correo no valido' })
  correo: string;

  @IsString()
  @IsNotEmpty({ message: 'escribe tu contrasena' })
  contrasena: string;

  //req 10 captcha
  @IsString()
  @IsNotEmpty({ message: 'falta el captcha' })
  captcha_id: string;

  @IsString()
  @IsNotEmpty({ message: 'escribe el codigo de la imagen' })
  captcha_texto: string;
}

export class RegistroDto {
  @IsString()
  @Matches(/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]{3,80}$/, { message: 'nombre no valido (solo letras)' })
  nombre: string;

  @Matches(/^[67]\d{7}$/, { message: 'celular de 8 digitos que empiece con 6 o 7' })
  celular: string;

  @IsEmail({}, { message: 'correo no valido' })
  correo: string;

  @IsString()
  @MinLength(8, { message: 'la contrasena debe tener al menos 8 caracteres' })
  contrasena: string;
}

export class RecuperarDto {
  @IsEmail({}, { message: 'correo no valido' })
  correo: string;
}

export class RestablecerDto {
  @IsEmail({}, { message: 'correo no valido' })
  correo: string;

  @IsString()
  @Length(6, 6, { message: 'el codigo tiene 6 digitos' })
  codigo: string;

  @IsString()
  @MinLength(8, { message: 'la contrasena debe tener al menos 8 caracteres' })
  contrasena: string;
}

export class CambiarContrasenaDto {
  @IsString()
  @IsNotEmpty()
  actual: string;

  @IsString()
  @MinLength(8, { message: 'la contrasena debe tener al menos 8 caracteres' })
  nueva: string;
}
