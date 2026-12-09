//req 3 rutas de promociones: lectura publica, cambios solo del dueño
import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Publico, Roles } from '../comun/roles.decorator.js';
import { PromocionesService } from './promociones.service.js';
import { CreatePromocionDto } from './dto/create-promocion.dto.js';
import { UpdatePromocionDto } from './dto/update-promocion.dto.js';

@ApiTags('promociones')
@ApiBearerAuth()
@Controller('promociones')
export class PromocionesController {
  constructor(private readonly promocionesService: PromocionesService) {}

  @Publico()
  @Get()
  vigentes() {
    return this.promocionesService.vigentes();
  }

  @Roles('dueno')
  @Get('todas')
  todas() {
    return this.promocionesService.todas();
  }

  @Publico()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.promocionesService.findOne(+id);
  }

  @Roles('dueno')
  @Post()
  create(@Body() dto: CreatePromocionDto) {
    return this.promocionesService.create(dto);
  }

  @Roles('dueno')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePromocionDto) {
    return this.promocionesService.update(+id, dto);
  }

  @Roles('dueno')
  @Patch(':id/pausar')
  pausar(@Param('id') id: string, @Body() cuerpo: { activa: number }) {
    return this.promocionesService.pausar(+id, cuerpo.activa);
  }

  @Roles('dueno')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.promocionesService.remove(+id);
  }
}
