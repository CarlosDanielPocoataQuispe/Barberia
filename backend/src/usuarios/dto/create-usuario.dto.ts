//req 6 validaciones para crear cuentas del personal
import { IsEmail, IsIn, IsString, Matches, MinLength } from 'class-validator';

export class CreateUsuarioDto {
  @IsString()
  @Matches(/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]{3,80}$/, { message: 'nombre no valido (solo letras)' })
  nombre: string;

  @Matches(/^[67]\d{7}$/, { message: 'celular de 8 digitos que empiece con 6 o 7' })
  celular: string;

  @IsEmail({}, { message: 'correo no valido' })
  correo: string;

  @IsString()
  @MinLength(8)
  contrasena: string;

  @IsIn(['dueno', 'programador'], { message: 'rol no valido' })
  rol: string;
}
