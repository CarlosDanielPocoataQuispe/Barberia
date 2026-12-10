//req 5 arranque del backend en nestjs, req 15 documentacion con swagger en /docs
import './comun/bd.js';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { existsSync } from 'fs';
import { join } from 'path';
import { AppModule } from './app.module.js';
import { completarDocumento, PAGINA_DOCS } from './comun/swagger.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  //req 13 detras de un proxy (vercel) la ip real viene en la cabecera, no en la conexion
  app.set('trust proxy', true);

  //req 6 valida los datos que llegan (los dto)
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  app.enableCors({ origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : true });

  //req 3 fotos guardadas en la carpeta uploads (solo en tu computadora, en linea van a supabase storage)
  try {
    const carpeta = join(process.cwd(), 'uploads');
    if (existsSync(carpeta)) app.useStaticAssets(carpeta, { prefix: '/uploads/' });
  } catch (error) {
    console.error('req 3 no se pudo servir la carpeta uploads', error);
  }

  //req 15 swagger
  try {
    const configuracion = new DocumentBuilder()
      .setTitle('API de la barberia')
      .setDescription('Sistema de gestion de barberia. Las rutas con candado necesitan token: inicia sesion en POST /auth/login y pega el token con el boton Authorize.')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    SwaggerModule.setup('docs', app, completarDocumento(SwaggerModule.createDocument(app, configuracion)), { ui: false });
    app.getHttpAdapter().get('/docs', (_peticion: any, respuesta: any) => respuesta.type('html').send(PAGINA_DOCS));
  } catch (error) {
    console.error('req 15 no se pudo preparar swagger', error);
  }

  await app.listen(process.env.PORT ?? 3001);
}

bootstrap().catch((error) => {
  console.error('req 5 el backend no pudo arrancar', error);
  process.exit(1);
});
