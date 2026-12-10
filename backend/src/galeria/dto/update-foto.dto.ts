//req 6 actualizar foto (campos opcionales)
import { PartialType } from '@nestjs/swagger';
import { CreateFotoDto } from './create-foto.dto.js';

export class UpdateFotoDto extends PartialType(CreateFotoDto) {}
