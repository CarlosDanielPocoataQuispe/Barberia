//req 3 modulo de contenido
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contenido } from './entities/contenido.entity.js';
import { ContenidoService } from './contenido.service.js';
import { ContenidoController } from './contenido.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Contenido])],
  controllers: [ContenidoController],
  providers: [ContenidoService],
  exports: [ContenidoService],
})
export class ContenidoModule {}
