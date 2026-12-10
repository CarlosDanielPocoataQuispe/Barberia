//req 3 rutas de fidelidad: el cliente ve su avance y pide canjes, el dueño administra
import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery } from '@nestjs/swagger';
import { Publico, Roles, UsuarioActual } from '../comun/roles.decorator.js';
import { FidelidadService } from './fidelidad.service.js';
import { AjusteDto, CanjeDto, RechazoDto, ReglasDto, TextoDto } from './dto/fidelidad.dto.js';

@ApiTags('fidelidad')
@ApiBearerAuth()
@Controller('fidelidad')
export class FidelidadController {
  constructor(private readonly fidelidadService: FidelidadService) {}

  private clienteDe(usuario: any): number {
    if (!usuario.cliente_id) throw new BadRequestException('tu cuenta no tiene ficha de cliente');
    return usuario.cliente_id;
  }

  // ----- publico: las reglas se pueden ver sin iniciar sesion -----
  @Publico()
  @Get('reglas')
  async reglas() {
    return { reglas: await this.fidelidadService.reglas(), textos: await this.fidelidadService.textos(false) };
  }

  // ----- cliente -----
  @Roles('cliente')
  @Get('mi-resumen')
  miResumen(@UsuarioActual() usuario: any) {
    return this.fidelidadService.resumen(this.clienteDe(usuario));
  }

  @Roles('cliente')
  @Get('aviso')
  aviso(@UsuarioActual() usuario: any) {
    return this.fidelidadService.aviso(this.clienteDe(usuario));
  }

  @Roles('cliente')
  @Post('canjes')
  canjear(@UsuarioActual() usuario: any, @Body() dto: CanjeDto) {
    return this.fidelidadService.solicitarCanje(this.clienteDe(usuario), dto);
  }

  @Roles('cliente')
  @Patch('canjes/:id/cancelar')
  cancelar(@UsuarioActual() usuario: any, @Param('id') id: string) {
    return this.fidelidadService.cancelarCanje(this.clienteDe(usuario), +id);
  }

  // ----- dueño -----
  @Roles('dueno')
  @Get('clientes/:id/resumen')
  resumenCliente(@Param('id') id: string) {
    return this.fidelidadService.resumen(+id);
  }

  @Roles('dueno')
  @Post('clientes/:id/canjes')
  canjearPorCliente(@Param('id') id: string, @Body() dto: CanjeDto) {
    return this.fidelidadService.solicitarParaCliente(+id, dto);
  }

  // get /fidelidad/canjes?estado=solicitado
  @Roles('dueno')
  @Get('canjes')
  @ApiQuery({ name: 'estado', required: false, description: 'Estado: solicitado, aprobado, rechazado o cancelado', example: 'solicitado' })
  canjes(@Query('estado') estado: string) {
    return this.fidelidadService.canjes(estado);
  }

  @Roles('dueno')
  @Patch('canjes/:id/aprobar')
  aprobar(@Param('id') id: string) {
    return this.fidelidadService.aprobarCanje(+id);
  }

  @Roles('dueno')
  @Patch('canjes/:id/rechazar')
  rechazar(@Param('id') id: string, @Body() dto: RechazoDto) {
    return this.fidelidadService.rechazarCanje(+id, dto.nota);
  }

  @Roles('dueno')
  @Post('ajustes')
  ajustar(@UsuarioActual() usuario: any, @Body() dto: AjusteDto) {
    return this.fidelidadService.ajustar(dto, usuario.id);
  }

  @Roles('dueno')
  @Put('reglas')
  guardarReglas(@Body() dto: ReglasDto) {
    return this.fidelidadService.guardarReglas(dto);
  }

  @Roles('dueno')
  @Get('textos/todos')
  textos() {
    return this.fidelidadService.textos(true);
  }

  @Roles('dueno')
  @Post('textos')
  crearTexto(@Body() dto: TextoDto) {
    return this.fidelidadService.crearTexto(dto);
  }

  @Roles('dueno')
  @Patch('textos/:id')
  actualizarTexto(@Param('id') id: string, @Body() dto: TextoDto) {
    return this.fidelidadService.actualizarTexto(+id, dto);
  }

  @Roles('dueno')
  @Delete('textos/:id')
  quitarTexto(@Param('id') id: string) {
    return this.fidelidadService.quitarTexto(+id);
  }
}
