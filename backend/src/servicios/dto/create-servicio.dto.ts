//req 6 validaciones de servicio
import { IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length, MaxLength, Min } from 'class-validator';

export class CreateServicioDto {
  @IsInt({ message: 'elige una categoria' })
  categoria_id: number;

  @IsString()
  @IsNotEmpty({ message: 'el nombre no puede ir vacio' })
  @Length(3, 100, { message: 'el nombre debe tener al menos 3 letras' })
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  descripcion?: string;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'precio no valido' })
  @IsPositive({ message: 'el precio debe ser mayor a 0' })
  precio: number;

  @IsInt()
  @Min(10, { message: 'la duracion minima es 10 minutos' })
  duracion_min: number;

  @IsOptional()
  @IsString()
  imagen?: string;

  @IsOptional()
  @IsInt()
  orden?: number;

  @IsOptional()
  @IsIn([0, 1])
  destacado?: number;

  @IsOptional()
  @IsIn([0, 1])
  visible?: number;
}
