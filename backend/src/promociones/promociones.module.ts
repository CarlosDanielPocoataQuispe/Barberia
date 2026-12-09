//req 3 modulo de promociones
import { Module } from '@nestjs/common';
import { PromocionesService } from './promociones.service.js';
import { PromocionesController } from './promociones.controller.js';

@Module({
  controllers: [PromocionesController],
  providers: [PromocionesService],
  exports: [PromocionesService],
})
export class PromocionesModule {}
