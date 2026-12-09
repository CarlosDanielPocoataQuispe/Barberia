//req 3 modulo de galeria
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Foto } from './entities/foto.entity.js';
import { GaleriaService } from './galeria.service.js';
import { GaleriaController } from './galeria.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Foto])],
  controllers: [GaleriaController],
  providers: [GaleriaService],
})
export class GaleriaModule {}
