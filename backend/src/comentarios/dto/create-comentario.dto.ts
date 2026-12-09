//req 6 validaciones del comentario
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateComentarioDto {
  @IsString()
  @IsNotEmpty({ message: 'escribe tu comentario' })
  @Length(10, 300, { message: 'el comentario debe tener entre 10 y 300 caracteres' })
  texto: string;
}
