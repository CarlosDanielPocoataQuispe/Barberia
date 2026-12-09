//req 6 validaciones de foto de galeria
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class CreateFotoDto {
  @IsString()
  @IsNotEmpty({ message: 'el titulo no puede ir vacio' })
  @Length(2, 100)
  titulo: string;

  @IsString()
  @IsNotEmpty({ message: 'falta la imagen' })
  imagen: string;

  @IsOptional()
  @IsInt()
  orden?: number;

  @IsOptional()
  @IsIn([0, 1])
  visible?: number;
}
