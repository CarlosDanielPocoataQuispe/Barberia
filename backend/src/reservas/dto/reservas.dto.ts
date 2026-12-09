//req 6 validaciones de reservas
import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsIn, IsInt, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';

export class CreateReservaDto {
  @IsInt({ message: 'elige un servicio' })
  servicio_id: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'elige una fecha valida (aaaa-mm-dd)' })
  fecha: string;

  @Matches(/^\d{2}:\d{2}$/, { message: 'elige una hora valida (hh:mm)' })
  hora: string;

  @IsOptional()
  @IsString()
  @MaxLength(200, { message: 'la nota es muy larga' })
  nota?: string;

  @IsOptional()
  @IsInt()
  promocion_id?: number;
}

export class UpdateReservaDto extends PartialType(OmitType(CreateReservaDto, ['promocion_id'] as const)) {}

export class EstadoReservaDto {
  @IsIn(['pendiente', 'confirmada', 'atendida', 'cancelada', 'no_vino'], { message: 'estado no valido' })
  estado: string;
}

// atencion o cita registrada por el dueño (clientes sin internet)
export class PresencialDto {
  @IsOptional()
  @IsInt()
  cliente_id?: number;

  @IsOptional()
  @IsString()
  @Length(3, 100, { message: 'escribe el nombre del cliente' })
  nombre?: string;

  @IsOptional()
  @Matches(/^[67]\d{7}$/, { message: 'celular de 8 digitos que empiece con 6 o 7' })
  celular?: string;

  @IsInt({ message: 'elige un servicio' })
  servicio_id: number;

  // ahora = atendido ya mismo, agendar = cita para otra fecha
  @IsIn(['ahora', 'agendar'])
  modo: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'fecha no valida' })
  fecha?: string;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/, { message: 'hora no valida' })
  hora?: string;

  @IsOptional()
  @IsIn(['presencial', 'telefono'])
  origen?: string;

  @IsOptional()
  @IsIn(['efectivo', 'qr', 'transferencia', 'deposito', 'whatsapp'])
  metodo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  referencia?: string;
}
