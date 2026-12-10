//req 3 rutas de clientes (solo dueño)
import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery } from '@nestjs/swagger';
import { Roles } from '../comun/roles.decorator.js';
import { ClientesService } from './clientes.service.js';
import { CreateClienteDto } from './dto/create-cliente.dto.js';
import { UpdateClienteDto } from './dto/update-cliente.dto.js';

@ApiTags('clientes')
@ApiBearerAuth()
@Roles('dueno')
@Controller('clientes')
export class ClientesController {
  constructor(private readonly clientesService: ClientesService) {}

  // get /clientes?q=texto
  @Get()
  @ApiQuery({ name: 'q', required: false, description: 'Texto a buscar: nombre o celular', example: 'Carlos' })
  buscar(@Query('q') q: string) {
    return this.clientesService.buscar(q);
  }

  @Post()
  crear(@Body() dto: CreateClienteDto) {
    return this.clientesService.crear(dto);
  }

  @Patch(':id')
  actualizar(@Param('id') id: string, @Body() dto: UpdateClienteDto) {
    return this.clientesService.actualizar(+id, dto);
  }

  @Get(':id/historial')
  historial(@Param('id') id: string) {
    return this.clientesService.historial(+id);
  }
}
