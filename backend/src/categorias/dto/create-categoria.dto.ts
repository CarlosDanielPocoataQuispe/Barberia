//req 6 validaciones de categoria
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class CreateCategoriaDto {
  @IsString()
  @IsNotEmpty({ message: 'el nombre no puede ir vacio' })
  @Length(2, 80, { message: 'el nombre debe tener entre 2 y 80 letras' })
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  descripcion?: string;

  @IsOptional()
  @IsString()
  imagen?: string;

  @IsOptional()
  @IsInt()
  orden?: number;

  @IsOptional()
  @IsIn([0, 1])
  visible?: number;
}
