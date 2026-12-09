//req 3 rutas de galeria: lectura publica, cambios solo del dueño
import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Publico, Roles } from '../comun/roles.decorator.js';
import { GaleriaService } from './galeria.service.js';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { UpdateFotoDto } from './dto/update-foto.dto.js';

@ApiTags('galeria')
@ApiBearerAuth()
@Controller('galeria')
export class GaleriaController {
  constructor(private readonly galeriaService: GaleriaService) {}

  @Publico()
  @Get()
  publicas() {
    return this.galeriaService.publicas();
  }

  @Roles('dueno')
  @Get('todas')
  todas() {
    return this.galeriaService.todas();
  }

  @Roles('dueno')
  @Post()
  create(@Body() dto: CreateFotoDto) {
    return this.galeriaService.create(dto);
  }

  @Roles('dueno')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFotoDto) {
    return this.galeriaService.update(+id, dto);
  }

  @Roles('dueno')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.galeriaService.remove(+id);
  }
}
