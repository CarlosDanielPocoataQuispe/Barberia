//req 7 reporte en pdf, req 8 datos de los graficos estadisticos, y exportar a csv
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import PDFDocument from 'pdfkit';
import { fechaDeHoy, sumarDias } from '../comun/utilidades.js';

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const NOMBRES_ESTADO: Record<string, string> = {
  atendida: 'Atendidas',
  confirmada: 'Confirmadas',
  pendiente: 'Pendientes',
  cancelada: 'Canceladas',
  no_vino: 'No vinieron',
};
const NOMBRES_METODO: Record<string, string> = {
  efectivo: 'Efectivo',
  qr: 'QR',
  transferencia: 'Transferencia',
  deposito: 'Depósito',
  whatsapp: 'WhatsApp',
};

//req 7 una fecha es valida si tiene formato AAAA-MM-DD y existe en el calendario
const fechaValida = (texto?: string) => {
  if (!texto || !FORMATO_FECHA.test(texto)) return false;
  const fecha = new Date(texto + 'T12:00:00Z');
  return !isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === texto;
};
const diasEntre = (desde: string, hasta: string) =>
  Math.round((new Date(hasta + 'T12:00:00').getTime() - new Date(desde + 'T12:00:00').getTime()) / 86400000);
const fechaCorta = (texto: string) => String(texto).slice(0, 10).split('-').reverse().join('/');
const recortar = (texto: any, largo: number) => {
  const t = String(texto ?? '');
  return t.length > largo ? t.slice(0, largo - 1) + '…' : t;
};

@Injectable()
export class ReportesService {
  constructor(private ds: DataSource) {}

  //req 7 y req 8 periodo del reporte: si faltan las fechas se usan los ultimos 30 dias (maximo 1 año)
  periodo(desde?: string, hasta?: string) {
    const hoy = fechaDeHoy();
    let h = fechaValida(hasta) ? hasta! : hoy;
    let d = fechaValida(desde) ? desde! : sumarDias(h, -29);
    if (d > h) [d, h] = [h, d];
    if (diasEntre(d, h) > 365) d = sumarDias(h, -365);
    return { desde: d, hasta: h };
  }

  //req 7 y req 8 todos los numeros del periodo (los ingresos cuentan solo pagos verificados)
  private async resumen(desde: string, hasta: string) {
    const rango = [desde, hasta];
    const [ingresos] = await this.ds.query(
      "SELECT COALESCE(SUM(monto), 0) AS total, COUNT(*) AS cobros FROM pagos WHERE estado = 'verificado' AND dia BETWEEN ? AND ?",
      rango,
    );
    const porDia = await this.ds.query("SELECT dia, SUM(monto) AS total FROM pagos WHERE estado = 'verificado' AND dia BETWEEN ? AND ? GROUP BY dia", rango);
    const metodos = await this.ds.query(
      "SELECT metodo, COUNT(*) AS cobros, SUM(monto) AS total FROM pagos WHERE estado = 'verificado' AND dia BETWEEN ? AND ? GROUP BY metodo ORDER BY total DESC",
      rango,
    );
    const [pendientes] = await this.ds.query("SELECT COUNT(*) AS cantidad, COALESCE(SUM(monto), 0) AS monto FROM pagos WHERE estado = 'pendiente'");
    const porEstado = await this.ds.query('SELECT estado, COUNT(*) AS cantidad FROM reservas WHERE eliminado = 0 AND fecha BETWEEN ? AND ? GROUP BY estado', rango);
    const [clientes] = await this.ds.query(
      `SELECT (SELECT COUNT(*) FROM clientes WHERE eliminado = 0 AND creado_en::date BETWEEN ? AND ?) AS nuevos,
              (SELECT COUNT(*) FROM clientes WHERE eliminado = 0) AS total`,
      rango,
    );
    const [registros] = await this.ds.query(
      `SELECT (SELECT COUNT(*) FROM reservas WHERE eliminado = 0 AND creado_en::date BETWEEN ? AND ?) AS reservas_nuevas,
              (SELECT COUNT(*) FROM comentarios WHERE eliminado = 0 AND fecha::date BETWEEN ? AND ?) AS comentarios_nuevos,
              (SELECT COUNT(*) FROM fidelidad_canjes WHERE estado = 'aprobado' AND resuelto_en::date BETWEEN ? AND ?) AS canjes_aprobados`,
      [...rango, ...rango, ...rango],
    );
    const servicios = await this.ds.query(
      `SELECT s.nombre, COUNT(DISTINCT r.id) AS cantidad, COALESCE(SUM(p.monto), 0) AS ingresos
       FROM reservas r JOIN servicios s ON s.id = r.servicio_id
       LEFT JOIN pagos p ON p.reserva_id = r.id AND p.estado = 'verificado'
       WHERE r.estado = 'atendida' AND r.eliminado = 0 AND r.fecha BETWEEN ? AND ?
       GROUP BY s.id, s.nombre ORDER BY cantidad DESC, ingresos DESC LIMIT 6`,
      rango,
    );
    const frecuentes = await this.ds.query(
      `SELECT c.nombre, COUNT(*) AS cantidad FROM reservas r JOIN clientes c ON c.id = r.cliente_id
       WHERE r.estado = 'atendida' AND r.eliminado = 0 AND r.fecha BETWEEN ? AND ?
       GROUP BY c.id, c.nombre ORDER BY cantidad DESC, c.nombre LIMIT 5`,
      rango,
    );
    return { ingresos, porDia, metodos, pendientes, porEstado, clientes, registros, servicios, frecuentes };
  }

  //req 8 ingresos dia por dia (si el periodo pasa de 45 dias se agrupan por semana)
  private serieIngresos(desde: string, hasta: string, filas: any[]) {
    const mapa = new Map<string, number>(filas.map((f) => [String(f.dia).slice(0, 10), Number(f.total)]));
    const dias = diasEntre(desde, hasta) + 1;
    const semanal = dias > 45;
    const serie: { nombre: string; cantidad: number }[] = [];
    for (let i = 0; i < dias; i++) {
      const fecha = sumarDias(desde, i);
      const valor = mapa.get(fecha) ?? 0;
      if (!semanal) {
        serie.push({ nombre: fecha.slice(5).split('-').reverse().join('/'), cantidad: valor });
      } else {
        const grupo = Math.floor(i / 7);
        if (!serie[grupo]) serie[grupo] = { nombre: fecha.slice(5).split('-').reverse().join('/'), cantidad: 0 };
        serie[grupo].cantidad += valor;
      }
    }
    return { agrupado: semanal ? 'semana' : 'dia', serie };
  }

  //req 8 datos para los graficos y los indicadores de la pestaña de reportes
  async estadisticas(desde?: string, hasta?: string) {
    const p = this.periodo(desde, hasta);
    const r = await this.resumen(p.desde, p.hasta);
    const cuenta = (estado: string) => Number(r.porEstado.find((x: any) => x.estado === estado)?.cantidad ?? 0);
    const cobros = Number(r.ingresos.cobros);
    const total = Number(r.ingresos.total);
    const cerradas = cuenta('atendida') + cuenta('cancelada') + cuenta('no_vino');
    return {
      desde: p.desde,
      hasta: p.hasta,
      ingresos_total: total,
      cobros,
      ticket_promedio: cobros ? Math.round((total / cobros) * 100) / 100 : 0,
      pagos_pendientes: { cantidad: Number(r.pendientes.cantidad), monto: Number(r.pendientes.monto) },
      reservas_total: r.porEstado.reduce((s: number, x: any) => s + Number(x.cantidad), 0),
      tasa_asistencia: cerradas ? Math.round((cuenta('atendida') / cerradas) * 100) : 0,
      clientes_nuevos: Number(r.clientes.nuevos),
      clientes_total: Number(r.clientes.total),
      ingresos_serie: this.serieIngresos(p.desde, p.hasta, r.porDia),
      asistencia: Object.keys(NOMBRES_ESTADO).map((estado) => ({ estado, nombre: NOMBRES_ESTADO[estado], cantidad: cuenta(estado) })),
      mas_solicitados: r.servicios.map((s: any) => ({ nombre: s.nombre, cantidad: Number(s.cantidad), ingresos: Number(s.ingresos) })),
      clientes_frecuentes: r.frecuentes.map((c: any) => ({ nombre: c.nombre, cantidad: Number(c.cantidad) })),
      metodos_pago: r.metodos.map((m: any) => ({ nombre: NOMBRES_METODO[m.metodo] ?? m.metodo, cantidad: Number(m.total), cobros: Number(m.cobros) })),
    };
  }

  // filas del detalle de cobros
  private async filas(desde: string, hasta: string): Promise<any[]> {
    return await this.ds.query(
      `SELECT p.dia, c.nombre AS cliente, s.nombre AS servicio, p.metodo, p.monto
       FROM pagos p JOIN reservas r ON r.id = p.reserva_id JOIN clientes c ON c.id = r.cliente_id JOIN servicios s ON s.id = r.servicio_id
       WHERE p.estado = 'verificado' AND p.dia >= ? AND p.dia <= ? ORDER BY p.dia, p.id`,
      [desde, hasta],
    );
  }

  //req 7 genera el pdf del reporte de gestion y lo manda por la respuesta
  async pdf(desde: string, hasta: string, respuesta: any) {
    const p = this.periodo(desde, hasta);
    const e = await this.estadisticas(p.desde, p.hasta);
    const resumen = await this.resumen(p.desde, p.hasta);
    const detalle = await this.filas(p.desde, p.hasta);
    const [negocio] = await this.ds.query("SELECT valor FROM contenido WHERE clave = 'nombre_negocio'");
    const [moneda] = await this.ds.query("SELECT valor FROM contenido WHERE clave = 'moneda'");
    const nombre = negocio?.valor ?? 'Barbería';
    const m = moneda?.valor ?? 'Bs';
    const dinero = (n: number) => `${m} ${Number(n).toFixed(2)}`;
    const ahora = new Date().toLocaleString('es-BO', { timeZone: 'America/La_Paz' });

    const doc = new PDFDocument({
      margin: 40,
      size: 'A4',
      bufferPages: true,
      info: { Title: `Reporte de gestión ${fechaCorta(p.desde)} al ${fechaCorta(p.hasta)}`, Author: nombre },
    });
    respuesta.setHeader('Content-Type', 'application/pdf');
    respuesta.setHeader('Content-Disposition', `attachment; filename="reporte-${p.desde}-a-${p.hasta}.pdf"`);
    doc.pipe(respuesta);

    const DORADO = '#d4af37';
    const OSCURO = '#14110a';
    const GRIS = '#6b6b6b';
    const CLARO = '#f5f1e6';
    let y = 0;
    const asegurar = (alto: number) => {
      if (y + alto > 800) {
        doc.addPage();
        y = 50;
      }
    };

    //req 7 encabezado
    doc.rect(0, 0, 595.28, 78).fill(OSCURO);
    doc.fillColor(DORADO).font('Helvetica-Bold').fontSize(20).text(nombre, 40, 20, { lineBreak: false });
    doc.fillColor('#ffffff').font('Helvetica').fontSize(11).text('Reporte de gestión', 40, 46, { lineBreak: false });
    doc.fillColor('#d9d4c4').fontSize(9);
    doc.text(`Período: ${fechaCorta(p.desde)} al ${fechaCorta(p.hasta)}`, 300, 28, { width: 255, align: 'right', lineBreak: false });
    doc.text(`Generado: ${ahora}`, 300, 44, { width: 255, align: 'right', lineBreak: false });
    y = 96;

    //req 7 indicadores principales
    const tarjeta = (x: number, y0: number, etiqueta: string, valor: string) => {
      doc.rect(x, y0, 121, 50).fill(CLARO);
      doc.rect(x, y0, 3, 50).fill(DORADO);
      doc.fillColor(GRIS).font('Helvetica').fontSize(8).text(etiqueta, x + 10, y0 + 9, { width: 107, lineBreak: false });
      doc.fillColor('#111111').font('Helvetica-Bold').fontSize(14).text(valor, x + 10, y0 + 24, { width: 107, lineBreak: false });
    };
    const kpis: [string, string][] = [
      ['Ingresos verificados', dinero(e.ingresos_total)],
      ['Cobros verificados', String(e.cobros)],
      ['Ticket promedio', dinero(e.ticket_promedio)],
      ['Pagos por verificar', `${e.pagos_pendientes.cantidad} (${dinero(e.pagos_pendientes.monto)})`],
      ['Reservas del período', String(e.reservas_total)],
      ['Tasa de asistencia', `${e.tasa_asistencia}%`],
      ['Clientes nuevos', String(e.clientes_nuevos)],
      ['Clientes registrados', String(e.clientes_total)],
    ];
    kpis.forEach(([etiqueta, valor], i) => tarjeta(40 + (i % 4) * 131.3, y + Math.floor(i / 4) * 60, etiqueta, valor));
    y += 128;

    const titulo = (texto: string, filas = 3) => {
      asegurar(30 + 16 * (Math.min(filas, 8) + 1));
      doc.fillColor('#111111').font('Helvetica-Bold').fontSize(12).text(texto, 40, y, { lineBreak: false });
      y += 17;
      doc.moveTo(40, y).lineTo(555, y).lineWidth(1).strokeColor(DORADO).stroke();
      y += 8;
    };

    type Columna = { t: string; w: number; a?: 'left' | 'right' };
    const tabla = (columnas: Columna[], filas: string[][]) => {
      const fila = (celdas: string[], cabecera: boolean, zebra: boolean) => {
        doc.rect(40, y - 2, 515, 16).fill(cabecera ? '#ece6d2' : zebra ? '#faf8f2' : '#ffffff');
        doc.fillColor('#111111').font(cabecera ? 'Helvetica-Bold' : 'Helvetica').fontSize(9);
        let x = 40;
        celdas.forEach((c, i) => {
          doc.text(c, x + 4, y + 1, { width: columnas[i].w - 8, align: columnas[i].a ?? 'left', lineBreak: false });
          x += columnas[i].w;
        });
        y += 16;
      };
      const cabecera = columnas.map((c) => c.t);
      asegurar(36);
      fila(cabecera, true, false);
      if (!filas.length) {
        doc.fillColor(GRIS).font('Helvetica').fontSize(9).text('Sin datos en este período.', 44, y + 1, { lineBreak: false });
        y += 16;
      }
      filas.forEach((f, i) => {
        if (y + 18 > 800) {
          doc.addPage();
          y = 50;
          fila(cabecera, true, false);
        }
        fila(f, false, i % 2 === 1);
      });
      y += 10;
    };

    //req 7 y req 8 grafico de ingresos dentro del pdf
    titulo(`Ingresos por ${e.ingresos_serie.agrupado === 'semana' ? 'semana' : 'día'}`, 6);
    const serie = e.ingresos_serie.serie;
    asegurar(110);
    const maximo = Math.max(1, ...serie.map((s) => s.cantidad));
    doc.rect(40, y, 515, 80).fill('#faf8f2');
    const hueco = serie.length > 40 ? 1 : 2;
    const ancho = (505 - hueco * (serie.length - 1)) / serie.length;
    serie.forEach((s, i) => {
      const alto = (s.cantidad / maximo) * 62;
      if (alto > 0) doc.rect(45 + i * (ancho + hueco), y + 76 - alto, ancho, alto).fill(DORADO);
    });
    doc.fillColor(GRIS).font('Helvetica').fontSize(7);
    if (serie.some((s) => s.cantidad > 0)) doc.text(`Máximo: ${dinero(maximo)}`, 46, y + 4, { lineBreak: false });
    doc.text(serie[0].nombre, 40, y + 84, { lineBreak: false });
    doc.text(serie[Math.floor(serie.length / 2)].nombre, 40, y + 84, { width: 515, align: 'center', lineBreak: false });
    doc.text(serie[serie.length - 1].nombre, 40, y + 84, { width: 515, align: 'right', lineBreak: false });
    y += 104;

    titulo('Ingresos por método de pago', resumen.metodos.length);
    tabla(
      [{ t: 'Método', w: 235 }, { t: 'Cobros', w: 90, a: 'right' }, { t: 'Monto', w: 110, a: 'right' }, { t: '% del total', w: 80, a: 'right' }],
      resumen.metodos.map((x: any) => [
        NOMBRES_METODO[x.metodo] ?? x.metodo,
        String(x.cobros),
        dinero(Number(x.total)),
        e.ingresos_total ? `${Math.round((Number(x.total) / e.ingresos_total) * 100)}%` : '0%',
      ]),
    );

    titulo('Servicios más solicitados', e.mas_solicitados.length);
    tabla(
      [{ t: 'Servicio', w: 295 }, { t: 'Atenciones', w: 100, a: 'right' }, { t: 'Ingresos', w: 120, a: 'right' }],
      e.mas_solicitados.map((s) => [recortar(s.nombre, 48), String(s.cantidad), dinero(s.ingresos)]),
    );

    titulo('Asistencia de clientes (reservas del período)', 5);
    const reservasTotal = Math.max(1, e.reservas_total);
    tabla(
      [{ t: 'Estado', w: 295 }, { t: 'Reservas', w: 100, a: 'right' }, { t: '%', w: 120, a: 'right' }],
      e.asistencia.map((a) => [a.nombre, String(a.cantidad), `${Math.round((a.cantidad / reservasTotal) * 100)}%`]),
    );

    titulo('Clientes más frecuentes', e.clientes_frecuentes.length);
    tabla(
      [{ t: 'Cliente', w: 395 }, { t: 'Atenciones', w: 120, a: 'right' }],
      e.clientes_frecuentes.map((c) => [recortar(c.nombre, 60), String(c.cantidad)]),
    );

    titulo('Otros movimientos del período', 4);
    tabla(
      [{ t: 'Concepto', w: 395 }, { t: 'Cantidad', w: 120, a: 'right' }],
      [
        ['Reservas registradas (nuevas)', String(Number(resumen.registros.reservas_nuevas))],
        ['Clientes nuevos', String(e.clientes_nuevos)],
        ['Comentarios nuevos', String(Number(resumen.registros.comentarios_nuevos))],
        ['Canjes de fidelidad aprobados', String(Number(resumen.registros.canjes_aprobados))],
      ],
    );

    const mostrados = detalle.slice(0, 40);
    titulo(`Detalle de cobros verificados${detalle.length > 40 ? ` (primeros 40 de ${detalle.length}; el resto está en el archivo Excel)` : ''}`);
    tabla(
      [{ t: 'Fecha', w: 70 }, { t: 'Cliente', w: 130 }, { t: 'Servicio', w: 150 }, { t: 'Método', w: 85 }, { t: 'Monto', w: 80, a: 'right' }],
      mostrados.map((f) => [fechaCorta(f.dia), recortar(f.cliente, 22), recortar(f.servicio, 26), NOMBRES_METODO[f.metodo] ?? f.metodo, dinero(Number(f.monto))]),
    );

    //req 7 pie de pagina con el numero de pagina
    const paginas = doc.bufferedPageRange();
    for (let i = paginas.start; i < paginas.start + paginas.count; i++) {
      doc.switchToPage(i);
      const margenInferior = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc.fillColor(GRIS).font('Helvetica').fontSize(8);
      doc.text(`${nombre} · Reporte de gestión · Página ${i + 1} de ${paginas.count}`, 40, 818, { width: 515, align: 'center', lineBreak: false });
      doc.page.margins.bottom = margenInferior;
    }
    doc.end();
  }

  // csv para abrir en excel (separador punto y coma)
  async csv(desde: string, hasta: string): Promise<string> {
    const p = this.periodo(desde, hasta);
    const filas = await this.filas(p.desde, p.hasta);
    const lineas = [['Fecha', 'Cliente', 'Servicio', 'Metodo', 'Monto']];
    for (const f of filas) lineas.push([String(f.dia).slice(0, 10), f.cliente, f.servicio, f.metodo, String(f.monto)]);
    return '\uFEFF' + lineas.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  }
}
