//req 13 modulo de bitacora (global para que lo use auth)
import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bitacora } from './entities/bitacora.entity.js';
import { BitacoraService } from './bitacora.service.js';
import { BitacoraController } from './bitacora.controller.js';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Bitacora])],
  controllers: [BitacoraController],
  providers: [BitacoraService],
  exports: [BitacoraService],
})
export class BitacoraModule {}
