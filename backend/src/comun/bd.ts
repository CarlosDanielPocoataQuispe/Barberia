//req 5 preparacion de postgresql: zona horaria de Bolivia, formato de fechas y numeros, y traduccion de las consultas
process.env.TZ = 'America/La_Paz';
import pg from 'pg';
import { DataSource } from 'typeorm';

//req 5 fechas como texto (2026-12-08), decimales y conteos como numeros
pg.types.setTypeParser(1082, (v: string) => v);
pg.types.setTypeParser(1114, (v: string) => v.slice(0, 19));
pg.types.setTypeParser(1700, (v: string) => parseFloat(v));
pg.types.setTypeParser(20, (v: string) => parseInt(v, 10));

//req 5 tablas con columna id: sus insert devuelven el id nuevo
const CON_ID = new Set([
  'usuarios', 'clientes', 'categorias', 'servicios', 'horarios', 'bloqueos', 'promociones', 'reservas', 'pagos',
  'cierres_caja', 'comentarios', 'galeria', 'fidelidad_textos', 'fidelidad_premios', 'fidelidad_canjes',
  'fidelidad_ajustes', 'bitacora', 'recuperaciones',
]);

//req 5 cambia los ? por $1, $2... (sin tocar los que estan dentro de textos)
export function aPostgres(sql: string): string {
  let n = 0;
  let salida = '';
  let comilla = '';
  for (const c of sql) {
    if (comilla) {
      if (c === comilla) comilla = '';
      salida += c;
    } else if (c === "'" || c === '"') {
      comilla = c;
      salida += c;
    } else if (c === '?') {
      n++;
      salida += '$' + n;
    } else {
      salida += c;
    }
  }
  return salida;
}

//req 5 las consultas del proyecto devuelven filas, con insertId y affectedRows como antes
DataSource.prototype.query = async function (this: DataSource, sql: string, parametros?: any[], ejecutor?: any) {
  let texto = aPostgres(sql);
  const tabla = /^\s*INSERT\s+INTO\s+(\w+)/i.exec(texto)?.[1];
  if (tabla && CON_ID.has(tabla) && !/RETURNING/i.test(texto)) texto += ' RETURNING id';
  const usado = ejecutor ?? this.createQueryRunner();
  try {
    const resultado: any = await usado.query(texto, parametros, true);
    const filas: any = resultado.records ?? [];
    filas.affectedRows = resultado.affected ?? 0;
    filas.insertId = filas[0]?.id;
    return filas;
  } finally {
    if (!ejecutor) await usado.release();
  }
} as any;
