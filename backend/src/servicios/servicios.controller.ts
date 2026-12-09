//req 3 rutas de servicios: lectura publica, cambios solo del dueño
import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Publico, Roles } from '../comun/roles.decorator.js';
import { ServiciosService } from './servicios.service.js';
import { CreateServicioDto } from './dto/create-servicio.dto.js';
import { UpdateServicioDto } from './dto/update-servicio.dto.js';

@ApiTags('servicios')
@ApiBearerAuth()
@Controller('servicios')
export class ServiciosController {
  constructor(private readonly serviciosService: ServiciosService) {}

  @Publico()
  @Get()
  publicos() {
    return this.serviciosService.publicos();
  }

  @Roles('dueno')
  @Get('todos')
  todos() {
    return this.serviciosService.todos();
  }

  @Roles('dueno')
  @Post()
  create(@Body() dto: CreateServicioDto) {
    return this.serviciosService.create(dto);
  }

  @Roles('dueno')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateServicioDto) {
    return this.serviciosService.update(+id, dto);
  }

  @Roles('dueno')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.serviciosService.remove(+id);
  }
}
