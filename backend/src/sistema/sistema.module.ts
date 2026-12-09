//req 5 modulo del sistema
import { Module } from '@nestjs/common';
import { SistemaService } from './sistema.service.js';
import { SistemaController } from './sistema.controller.js';

@Module({
  controllers: [SistemaController],
  providers: [SistemaService],
})
export class SistemaModule {}
