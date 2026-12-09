//req 6 validaciones de fidelidad (reglas, textos, canjes y ajustes)
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Length, MaxLength, Min } from 'class-validator';

export class ReglasDto {
  @IsIn([0, 1])
  activo: number;

  @IsString()
  @Length(3, 100, { message: 'escribe un titulo' })
  titulo: string;

  @IsInt()
  @Min(1, { message: 'las visitas por premio deben ser 1 o mas' })
  visitas_por_premio: number;

  @IsIn(['mas_comun', 'minimo'], { message: 'criterio no valido' })
  criterio: string;

  @IsInt()
  @Min(1, { message: 'la vigencia minima es 1 mes' })
  vigencia_meses: number;

  @IsInt()
  @Min(0, { message: 'el maximo acumulado no puede ser negativo (0 = sin limite)' })
  maximo_acumulado: number;

  @IsInt()
  @Min(0)
  confirmar_dias: number;
}

export class TextoDto {
  @IsString()
  @Length(5, 250, { message: 'el texto debe tener entre 5 y 250 caracteres' })
  texto: string;

  @IsOptional()
  @IsInt()
  orden?: number;

  @IsOptional()
  @IsIn([0, 1])
  visible?: number;
}

export class CanjeDto {
  @IsInt({ message: 'elige el servicio a canjear' })
  servicio_id: number;
}

export class RechazoDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  nota?: string;
}

export class AjusteDto {
  @IsInt()
  cliente_id: number;

  @IsInt({ message: 'las visitas deben ser un numero entero' })
  visitas: number;

  @IsString()
  @IsNotEmpty({ message: 'escribe el motivo' })
  @Length(3, 150)
  motivo: string;
}
