//req 3 modulo de reservas
import { Module } from '@nestjs/common';
import { HorariosModule } from '../horarios/horarios.module.js';
import { PromocionesModule } from '../promociones/promociones.module.js';
import { FidelidadModule } from '../fidelidad/fidelidad.module.js';
import { PagosModule } from '../pagos/pagos.module.js';
import { ReservasService } from './reservas.service.js';
import { ReservasController } from './reservas.controller.js';

@Module({
  imports: [HorariosModule, PromocionesModule, FidelidadModule, PagosModule],
  controllers: [ReservasController],
  providers: [ReservasService],
})
export class ReservasModule {}
