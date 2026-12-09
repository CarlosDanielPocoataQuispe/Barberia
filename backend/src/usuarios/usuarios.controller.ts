//req 10 rutas de usuarios (solo programador)
import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../comun/roles.decorator.js';
import { UsuariosService } from './usuarios.service.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';

@ApiTags('usuarios')
@ApiBearerAuth()
@Roles('programador')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  listar() {
    return this.usuariosService.listar();
  }

  @Post()
  crear(@Body() dto: CreateUsuarioDto) {
    return this.usuariosService.crear(dto);
  }

  @Patch(':id/estado')
  estado(@Param('id') id: string, @Body() cuerpo: { activo: number }) {
    return this.usuariosService.cambiarEstado(+id, cuerpo.activo);
  }

  @Post(':id/restablecer')
  restablecer(@Param('id') id: string) {
    return this.usuariosService.restablecer(+id);
  }
}
