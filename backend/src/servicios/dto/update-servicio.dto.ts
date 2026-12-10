//req 6 actualizar servicio (campos opcionales)
import { PartialType } from '@nestjs/swagger';
import { CreateServicioDto } from './create-servicio.dto.js';

export class UpdateServicioDto extends PartialType(CreateServicioDto) {}
