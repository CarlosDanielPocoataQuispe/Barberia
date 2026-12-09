//req 6 actualizar promocion (campos opcionales)
import { PartialType } from '@nestjs/mapped-types';
import { CreatePromocionDto } from './create-promocion.dto.js';

export class UpdatePromocionDto extends PartialType(CreatePromocionDto) {}
