//req 5 ruta raiz: sirve para comprobar que el backend esta encendido
import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Publico } from './comun/roles.decorator.js';

@ApiTags('inicio')
@Controller()
export class AppController {
  @Publico()
  @Get()
  raiz() {
    return { mensaje: 'api de la barberia funcionando', documentacion: '/docs' };
  }
}
