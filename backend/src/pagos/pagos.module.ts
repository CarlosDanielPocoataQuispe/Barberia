//req 3 modulo de pagos
import { Module } from '@nestjs/common';
import { FidelidadModule } from '../fidelidad/fidelidad.module.js';
import { PagosService } from './pagos.service.js';
import { PagosController } from './pagos.controller.js';

@Module({
  imports: [FidelidadModule],
  controllers: [PagosController],
  providers: [PagosService],
  exports: [PagosService],
})
export class PagosModule {}
