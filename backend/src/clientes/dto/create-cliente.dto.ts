//req 6 validaciones de clientes (tambien los que no usan internet)
import { IsString, Length, Matches } from 'class-validator';

export class CreateClienteDto {
  @IsString()
  @Length(3, 100, { message: 'escribe el nombre del cliente' })
  nombre: string;

  @Matches(/^[67]\d{7}$/, { message: 'celular de 8 digitos que empiece con 6 o 7' })
  celular: string;
}
