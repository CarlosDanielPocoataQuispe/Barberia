//req 7 y req 8 rutas de reportes (solo dueño)
import { Controller, Get, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../comun/roles.decorator.js';
import { ReportesService } from './reportes.service.js';

@ApiTags('reportes')
@ApiBearerAuth()
@Roles('dueno')
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  //req 8 get /reportes/estadisticas
  @Get('estadisticas')
  estadisticas() {
    return this.reportesService.estadisticas();
  }

  //req 7 get /reportes/ingresos/pdf?desde=2026-11-01&hasta=2026-11-30
  @Get('ingresos/pdf')
  pdf(@Query('desde') desde: string, @Query('hasta') hasta: string, @Res() respuesta: any) {
    return this.reportesService.pdf(desde, hasta, respuesta);
  }

  @Get('ingresos/csv')
  async csv(@Query('desde') desde: string, @Query('hasta') hasta: string, @Res() respuesta: any) {
    const texto = await this.reportesService.csv(desde, hasta);
    respuesta.setHeader('Content-Type', 'text/csv; charset=utf-8');
    respuesta.setHeader('Content-Disposition', 'attachment; filename="reporte-ingresos.csv"');
    respuesta.send(texto);
  }
}
