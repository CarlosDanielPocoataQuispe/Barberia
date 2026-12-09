//req 6 validaciones de pagos
import { IsIn, IsInt, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class AvisarPagoDto {
  @IsInt({ message: 'elige la cita' })
  reserva_id: number;

  @IsIn(['qr', 'transferencia', 'deposito', 'whatsapp'], { message: 'metodo de pago no valido' })
  metodo: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  referencia?: string;
}

export class CobrarDto {
  @IsInt({ message: 'elige la cita' })
  reserva_id: number;

  @IsIn(['efectivo', 'qr', 'transferencia', 'deposito', 'whatsapp'], { message: 'metodo de pago no valido' })
  metodo: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  referencia?: string;
}

export class CerrarCajaDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'fecha no valida (aaaa-mm-dd)' })
  fecha: string;
}
