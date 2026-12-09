//req 6 validaciones de promocion (precio, stock y fechas)
import { IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length, Matches, MaxLength, Min } from 'class-validator';

export class CreatePromocionDto {
  @IsString()
  @Length(2, 60, { message: 'elige la ocasion' })
  ocasion: string;

  @IsString()
  @IsNotEmpty({ message: 'el titulo no puede ir vacio' })
  @Length(3, 100, { message: 'el titulo debe tener al menos 3 letras' })
  titulo: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  descripcion?: string;

  @IsInt({ message: 'elige el servicio' })
  servicio_id: number;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'precio no valido' })
  @IsPositive({ message: 'el precio debe ser mayor a 0' })
  precio_promo: number;

  @IsInt({ message: 'el stock debe ser un numero entero' })
  @Min(1, { message: 'el stock minimo es 1' })
  stock: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'fecha de inicio no valida' })
  fecha_inicio: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'fecha limite no valida' })
  fecha_fin: string;

  @IsOptional()
  @IsString()
  imagen?: string;

  @IsOptional()
  @IsIn([0, 1])
  activa?: number;
}
