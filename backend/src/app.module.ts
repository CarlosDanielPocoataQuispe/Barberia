//req 5 modulo principal: conexion a postgresql (supabase) y todos los modulos
import './comun/bd.js';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BD, JWT_SECRET } from './comun/configuracion.js';
import { AuthGuard } from './comun/auth.guard.js';
import { AppController } from './app.controller.js';
import { BitacoraModule } from './bitacora/bitacora.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { ClientesModule } from './clientes/clientes.module.js';
import { CategoriasModule } from './categorias/categorias.module.js';
import { ServiciosModule } from './servicios/servicios.module.js';
import { HorariosModule } from './horarios/horarios.module.js';
import { PromocionesModule } from './promociones/promociones.module.js';
import { ReservasModule } from './reservas/reservas.module.js';
import { PagosModule } from './pagos/pagos.module.js';
import { ComentariosModule } from './comentarios/comentarios.module.js';
import { GaleriaModule } from './galeria/galeria.module.js';
import { ContenidoModule } from './contenido/contenido.module.js';
import { ArchivosModule } from './archivos/archivos.module.js';
import { FidelidadModule } from './fidelidad/fidelidad.module.js';
import { ReportesModule } from './reportes/reportes.module.js';
import { SistemaModule } from './sistema/sistema.module.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      ...(BD.url
        ? { url: BD.url }
        : { host: BD.host, port: BD.port, username: BD.username, password: BD.password, database: BD.database }),
      ssl: BD.ssl ? { rejectUnauthorized: false } : false,
      autoLoadEntities: true,
      synchronize: false, // las tablas se crean con sql/barberia.postgres.sql
      extra: { max: BD.pool },
    }),
    //req 10 token jwt para toda la aplicacion
    JwtModule.register({ global: true, secret: JWT_SECRET, signOptions: { expiresIn: '8h' } }),
    BitacoraModule,
    AuthModule,
    UsuariosModule,
    ClientesModule,
    CategoriasModule,
    ServiciosModule,
    HorariosModule,
    PromocionesModule,
    ReservasModule,
    PagosModule,
    ComentariosModule,
    GaleriaModule,
    ContenidoModule,
    ArchivosModule,
    FidelidadModule,
    ReportesModule,
    SistemaModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}
