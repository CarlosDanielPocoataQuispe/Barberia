//req 5 rutas del programador: estado y respaldo
import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../comun/roles.decorator.js';
import { SistemaService } from './sistema.service.js';

@ApiTags('sistema')
@ApiBearerAuth()
@Roles('programador')
@Controller('sistema')
export class SistemaController {
  constructor(private readonly sistemaService: SistemaService) {}

  @Get('estado')
  estado() {
    return this.sistemaService.estado();
  }

  @Get('respaldo')
  respaldo() {
    return this.sistemaService.respaldo();
  }
}
