//req 3 rutas de reservas: el cliente maneja las suyas y el dueño todas
import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery } from '@nestjs/swagger';
import { Roles, UsuarioActual } from '../comun/roles.decorator.js';
import { ReservasService } from './reservas.service.js';
import { CreateReservaDto, EstadoReservaDto, PresencialDto, UpdateReservaDto } from './dto/reservas.dto.js';

@ApiTags('reservas')
@ApiBearerAuth()
@Controller('reservas')
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  // ----- cliente -----
  @Roles('cliente')
  @Post()
  crear(@UsuarioActual() usuario: any, @Body() dto: CreateReservaDto) {
    return this.reservasService.crear(usuario, dto);
  }

  @Roles('cliente')
  @Get('mias')
  mias(@UsuarioActual() usuario: any) {
    return this.reservasService.mias(usuario);
  }

  @Roles('cliente')
  @Patch(':id/editar')
  editar(@UsuarioActual() usuario: any, @Param('id') id: string, @Body() dto: UpdateReservaDto) {
    return this.reservasService.editar(usuario, +id, dto);
  }

  @Roles('cliente')
  @Patch(':id/confirmar-atencion')
  confirmarAtencion(@UsuarioActual() usuario: any, @Param('id') id: string) {
    return this.reservasService.confirmarAtencion(usuario, +id);
  }

  // cliente (la suya) o dueño (cualquiera)
  @Roles('cliente', 'dueno')
  @Patch(':id/cancelar')
  cancelar(@UsuarioActual() usuario: any, @Param('id') id: string) {
    return this.reservasService.cancelar(usuario, +id);
  }

  // ----- dueño -----
  // get /reservas?periodo=hoy&estado=pendiente
  @Roles('dueno')
  @Get()
  @ApiQuery({ name: 'periodo', required: false, description: 'Filtro de fechas: hoy, semana, mes o proximas', example: 'hoy' })
  @ApiQuery({ name: 'estado', required: false, description: 'Estado: pendiente, confirmada, atendida, cancelada o no_vino', example: 'pendiente' })
  listar(@Query('periodo') periodo: string, @Query('estado') estado: string) {
    return this.reservasService.listar(periodo, estado);
  }

  @Roles('dueno')
  @Post('presencial')
  presencial(@UsuarioActual() usuario: any, @Body() dto: PresencialDto) {
    return this.reservasService.presencial(usuario, dto);
  }

  @Roles('dueno')
  @Patch(':id/estado')
  cambiarEstado(@Param('id') id: string, @Body() dto: EstadoReservaDto) {
    return this.reservasService.cambiarEstado(+id, dto.estado);
  }

  @Roles('dueno')
  @Delete(':id')
  eliminar(@Param('id') id: string) {
    return this.reservasService.eliminar(+id);
  }
}
