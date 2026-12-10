//req 3 get publico del contenido y put solo para el dueño
import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Publico, Roles } from '../comun/roles.decorator.js';
import { ContenidoService } from './contenido.service.js';

@ApiTags('contenido')
@ApiBearerAuth()
@Controller('contenido')
export class ContenidoController {
  constructor(private readonly contenidoService: ContenidoService) {}

  @Publico()
  @Get()
  obtener() {
    return this.contenidoService.obtener();
  }

  @Roles('dueno')
  @Get('editable')
  editable() {
    return this.contenidoService.editable();
  }

  @Roles('dueno')
  @ApiBody({ schema: { type: 'object', additionalProperties: { type: 'string' }, example: { nombre_negocio: 'Carlitos Barbería', telefono: '78925504' } } })
  @Put()
  guardar(@Body() valores: Record<string, string>) {
    return this.contenidoService.guardar(valores);
  }
}
