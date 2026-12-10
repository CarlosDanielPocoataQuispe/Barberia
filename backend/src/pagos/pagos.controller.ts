//req 3 rutas de pagos y caja
import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery } from '@nestjs/swagger';
import { Roles, UsuarioActual } from '../comun/roles.decorator.js';
import { PagosService } from './pagos.service.js';
import { AvisarPagoDto, CerrarCajaDto, CobrarDto } from './dto/pagos.dto.js';

@ApiTags('pagos')
@ApiBearerAuth()
@Controller('pagos')
export class PagosController {
  constructor(private readonly pagosService: PagosService) {}

  // el cliente avisa su pago
  @Roles('cliente')
  @Post()
  avisar(@UsuarioActual() usuario: any, @Body() dto: AvisarPagoDto) {
    return this.pagosService.avisar(usuario, dto);
  }

  // ----- dueño -----
  @Roles('dueno')
  @Post('cobrar')
  cobrar(@UsuarioActual() usuario: any, @Body() dto: CobrarDto) {
    return this.pagosService.cobrar(usuario.id, dto);
  }

  @Roles('dueno')
  @Get('pendientes')
  pendientes() {
    return this.pagosService.pendientes();
  }

  @Roles('dueno')
  @Patch(':id/verificar')
  verificar(@UsuarioActual() usuario: any, @Param('id') id: string) {
    return this.pagosService.verificar(usuario.id, +id);
  }

  @Roles('dueno')
  @Patch(':id/rechazar')
  rechazar(@UsuarioActual() usuario: any, @Param('id') id: string) {
    return this.pagosService.rechazar(usuario.id, +id);
  }

  // get /pagos/caja?fecha=2026-11-25
  @Roles('dueno')
  @Get('caja')
  @ApiQuery({ name: 'fecha', required: false, description: 'Dia de la caja (AAAA-MM-DD). Si no se envia es hoy', example: '2026-12-09' })
  caja(@Query('fecha') fecha: string) {
    return this.pagosService.caja(fecha);
  }

  @Roles('dueno')
  @Post('caja/cerrar')
  cerrar(@Body() dto: CerrarCajaDto) {
    return this.pagosService.cerrarCaja(dto.fecha);
  }

  @Roles('dueno')
  @Get('caja/cierres')
  cierres() {
    return this.pagosService.cierres();
  }
}
