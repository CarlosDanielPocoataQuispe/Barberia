//req 5 arranque del backend en nestjs, req 15 documentacion con swagger en /docs
import './comun/bd.js';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { join } from 'path';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  //req 13 detras de un proxy (vercel) la ip real viene en la cabecera, no en la conexion
  app.set('trust proxy', true);

  //req 6 valida los datos que llegan (los dto)
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // el frontend de react corre en otro puerto, por eso se habilita cors
  app.enableCors({ origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : true });

  // las fotos subidas se ven en /uploads/nombre.jpg
  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads/' });

  //req 15 swagger
  const configuracion = new DocumentBuilder()
    .setTitle('API de la barberia')
    .setDescription('Sistema de gestion de barberia (nestjs + typeorm + postgresql)')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, configuracion));

  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
