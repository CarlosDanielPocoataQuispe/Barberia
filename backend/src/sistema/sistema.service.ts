//req 5 estado del servidor y respaldo de datos (solo programador)
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

const TABLAS = [
  'categorias', 'servicios', 'horarios', 'bloqueos', 'promociones', 'clientes', 'reservas', 'pagos', 'cierres_caja',
  'comentarios', 'galeria', 'contenido', 'fidelidad_reglas', 'fidelidad_textos', 'fidelidad_premios', 'fidelidad_canjes', 'fidelidad_ajustes',
];

@Injectable()
export class SistemaService {
  constructor(private ds: DataSource) {}

  async estado() {
    let base_datos = 'conectada';
    try {
      await this.ds.query('SELECT 1');
    } catch {
      base_datos = 'sin conexion';
    }
    const registros: Record<string, number> = {};
    for (const tabla of ['usuarios', 'clientes', 'servicios', 'reservas', 'pagos', 'comentarios', 'bitacora']) {
      const [fila] = await this.ds.query(`SELECT COUNT(*) AS total FROM ${tabla}`);
      registros[tabla] = Number(fila.total);
    }
    return {
      servidor: 'activo',
      base_datos,
      node: process.version,
      segundos_activo: Math.round(process.uptime()),
      registros,
    };
  }

  // devuelve todas las tablas en json (sin las contrasenas)
  async respaldo() {
    const datos: Record<string, any[]> = {};
    datos.usuarios = await this.ds.query('SELECT id, nombre, celular, correo, rol, activo, creado_en FROM usuarios');
    for (const tabla of TABLAS) datos[tabla] = await this.ds.query(`SELECT * FROM ${tabla}`);
    return { generado: new Date().toISOString(), datos };
  }
}
