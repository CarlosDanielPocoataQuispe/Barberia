//req 13 ver el log de acceso (solo programador)
import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../comun/roles.decorator.js';
import { BitacoraService } from './bitacora.service.js';

@ApiTags('bitacora')
@ApiBearerAuth()
@Roles('programador')
@Controller('bitacora')
export class BitacoraController {
  constructor(private readonly bitacoraService: BitacoraService) {}

  @Get()
  listar() {
    return this.bitacoraService.listar();
  }
}
