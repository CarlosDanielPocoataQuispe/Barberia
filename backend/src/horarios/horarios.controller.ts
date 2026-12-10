//req 3 rutas de horarios: lectura publica, cambios solo del dueño
import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery } from '@nestjs/swagger';
import { Publico, Roles } from '../comun/roles.decorator.js';
import { HorariosService } from './horarios.service.js';
import { CreateBloqueoDto, GuardarHorariosDto } from './dto/horarios.dto.js';

@ApiTags('horarios')
@ApiBearerAuth()
@Controller('horarios')
export class HorariosController {
  constructor(private readonly horariosService: HorariosService) {}

  @Publico()
  @Get()
  obtener() {
    return this.horariosService.obtener();
  }

  @Roles('dueno')
  @Put()
  guardar(@Body() dto: GuardarHorariosDto) {
    return this.horariosService.guardar(dto);
  }

  //req 14 get /horarios/estado
  @Publico()
  @Get('estado')
  estado() {
    return this.horariosService.estado();
  }

  // get /horarios/disponibles?fecha=2026-11-25&ignorar=5
  @Publico()
  @Get('disponibles')
  @ApiQuery({ name: 'fecha', required: false, description: 'Dia a consultar (AAAA-MM-DD)', example: '2026-12-15' })
  @ApiQuery({ name: 'ignorar', required: false, description: 'Id de una reserva a ignorar (al editarla)' })
  disponibles(@Query('fecha') fecha: string, @Query('ignorar') ignorar: string) {
    return this.horariosService.horasDelDia(fecha, Number(ignorar ?? 0));
  }

  @Roles('dueno')
  @Get('bloqueos')
  bloqueos() {
    return this.horariosService.bloqueos();
  }

  @Roles('dueno')
  @Post('bloqueos')
  crearBloqueo(@Body() dto: CreateBloqueoDto) {
    return this.horariosService.crearBloqueo(dto);
  }

  @Roles('dueno')
  @Delete('bloqueos/:id')
  quitarBloqueo(@Param('id') id: string) {
    return this.horariosService.quitarBloqueo(+id);
  }
}
