//req 6 validaciones de horarios y bloqueos
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, ValidateNested } from 'class-validator';

export class DiaDto {
  @IsInt()
  @Min(0)
  @Max(6)
  dia_semana: number;

  @IsIn([0, 1])
  atiende: number;

  @Matches(/^\d{2}:\d{2}$/, { message: 'hora de apertura no valida (hh:mm)' })
  abre: string;

  @Matches(/^\d{2}:\d{2}$/, { message: 'hora de cierre no valida (hh:mm)' })
  cierra: string;
}

export class GuardarHorariosDto {
  @IsArray()
  @ArrayMinSize(7, { message: 'faltan dias de la semana' })
  @ValidateNested({ each: true })
  @Type(() => DiaDto)
  dias: DiaDto[];

  @IsInt()
  @IsIn([15, 20, 30, 45, 60], { message: 'intervalo no valido' })
  intervalo_min: number;
}

export class CreateBloqueoDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'fecha no valida (aaaa-mm-dd)' })
  fecha: string;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/, { message: 'hora no valida (hh:mm)' })
  hora?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  motivo?: string;
}
