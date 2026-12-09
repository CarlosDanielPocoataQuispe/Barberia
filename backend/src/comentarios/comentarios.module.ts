//req 3 modulo de comentarios
import { Module } from '@nestjs/common';
import { ComentariosService } from './comentarios.service.js';
import { ComentariosController } from './comentarios.controller.js';

@Module({
  controllers: [ComentariosController],
  providers: [ComentariosService],
})
export class ComentariosModule {}
