//req 3 rutas de comentarios
import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Publico, Roles, UsuarioActual } from '../comun/roles.decorator.js';
import { ComentariosService } from './comentarios.service.js';
import { CreateComentarioDto } from './dto/create-comentario.dto.js';

@ApiTags('comentarios')
@ApiBearerAuth()
@Controller('comentarios')
export class ComentariosController {
  constructor(private readonly comentariosService: ComentariosService) {}

  @Publico()
  @Get()
  publicos() {
    return this.comentariosService.publicos();
  }

  @Roles('dueno')
  @Get('todos')
  todos() {
    return this.comentariosService.todos();
  }

  @Roles('cliente')
  @Post()
  crear(@UsuarioActual() usuario: any, @Body() dto: CreateComentarioDto) {
    return this.comentariosService.crear(usuario, dto);
  }

  @Roles('dueno')
  @Patch(':id/visible')
  mostrar(@Param('id') id: string, @Body() cuerpo: { visible: number }) {
    return this.comentariosService.mostrar(+id, cuerpo.visible);
  }

  @Roles('dueno')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.comentariosService.remove(+id);
  }
}
