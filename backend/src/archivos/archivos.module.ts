//req 3 modulo de archivos
import { Module } from '@nestjs/common';
import { ArchivosController } from './archivos.controller.js';

@Module({ controllers: [ArchivosController] })
export class ArchivosModule {}
