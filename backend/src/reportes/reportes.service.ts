//req 7 reporte en pdf, req 8 datos del grafico estadistico, y exportar a csv
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import PDFDocument from 'pdfkit';
import { fechaDeHoy, sumarDias } from '../comun/utilidades.js';

@Injectable()
export class ReportesService {
  constructor(private ds: DataSource) {}

  //req 8 datos para los graficos (ingresos solo con pagos verificados)
  async estadisticas() {
    const [total] = await this.ds.query("SELECT COALESCE(SUM(monto), 0) AS total, COUNT(*) AS cobros FROM pagos WHERE estado = 'verificado'");
    const mas_solicitados = await this.ds.query(
      `SELECT s.nombre, COUNT(*) AS cantidad FROM reservas r JOIN servicios s ON s.id = r.servicio_id
       WHERE r.estado = 'atendida' AND r.eliminado = 0 GROUP BY s.id, s.nombre ORDER BY cantidad DESC LIMIT 6`,
    );
    const clientes_frecuentes = await this.ds.query(
      `SELECT c.nombre, COUNT(*) AS cantidad FROM reservas r JOIN clientes c ON c.id = r.cliente_id
       WHERE r.estado = 'atendida' AND r.eliminado = 0 GROUP BY c.id, c.nombre ORDER BY cantidad DESC LIMIT 5`,
    );
    const porDia = await this.ds.query(
      `SELECT dia, SUM(monto) AS total FROM pagos WHERE estado = 'verificado' AND dia >= CURRENT_DATE - 6 GROUP BY dia`,
    );
    // se llenan los 7 dias (los que no tienen cobros van en 0)
    const ingresos_por_dia = [];
    for (let i = 6; i >= 0; i--) {
      const fecha = sumarDias(fechaDeHoy(), -i);
      const fila = porDia.find((x) => String(x.dia).slice(0, 10) === fecha);
      ingresos_por_dia.push({ nombre: fecha.slice(5).replace('-', '/'), cantidad: fila ? Number(fila.total) : 0 });
    }
    return { ingresos_total: Number(total.total), atendidas: Number(total.cobros), mas_solicitados, clientes_frecuentes, ingresos_por_dia };
  }

  // filas del reporte de ingresos (desde y hasta son opcionales)
  private async filas(desde?: string, hasta?: string): Promise<any[]> {
    return await this.ds.query(
      `SELECT p.dia, c.nombre AS cliente, s.nombre AS servicio, p.metodo, p.monto
       FROM pagos p JOIN reservas r ON r.id = p.reserva_id JOIN clientes c ON c.id = r.cliente_id JOIN servicios s ON s.id = r.servicio_id
       WHERE p.estado = 'verificado' AND p.dia >= ? AND p.dia <= ? ORDER BY p.dia, p.id`,
      [desde || '2000-01-01', hasta || '2999-12-31'],
    );
  }

  //req 7 genera el pdf y lo manda por la respuesta
  async pdf(desde: string, hasta: string, respuesta: any) {
    const filas = await this.filas(desde, hasta);
    const [negocio] = await this.ds.query("SELECT valor FROM contenido WHERE clave = 'nombre_negocio'");
    const total = filas.reduce((suma, f) => suma + Number(f.monto), 0);

    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    respuesta.setHeader('Content-Type', 'application/pdf');
    respuesta.setHeader('Content-Disposition', 'attachment; filename="reporte-ingresos.pdf"');
    doc.pipe(respuesta);

    doc.fontSize(18).text(negocio?.valor ?? 'Barberia', { align: 'left' });
    doc.fontSize(12).text('Reporte de ingresos');
    doc.fontSize(9).fillColor('#555').text(`Desde ${desde || 'el inicio'} hasta ${hasta || 'hoy'} · generado el ${new Date().toLocaleString('es-BO')}`);
    doc.moveDown().fillColor('#000').fontSize(10).text(`Total de ingresos: ${total.toFixed(2)}`);
    doc.text(`Cobros registrados: ${filas.length}`);
    doc.moveDown();

    // tabla simple: una linea por cobro
    const columnas = [40, 110, 260, 400, 480];
    const dibujar = (celdas: string[], negrita: boolean) => {
      if (doc.y > 770) doc.addPage();
      const y = doc.y;
      doc.font(negrita ? 'Helvetica-Bold' : 'Helvetica').fontSize(9);
      celdas.forEach((texto, i) => doc.text(String(texto), columnas[i], y, { width: (columnas[i + 1] ?? 555) - columnas[i] - 6, lineBreak: false }));
      doc.y = y + 16;
    };
    dibujar(['Fecha', 'Cliente', 'Servicio', 'Metodo', 'Monto'], true);
    for (const f of filas) dibujar([String(f.dia).slice(0, 10), f.cliente, f.servicio, f.metodo, Number(f.monto).toFixed(2)], false);
    if (filas.length === 0) doc.text('Sin cobros para mostrar.', 40);
    doc.end();
  }

  // csv para abrir en excel (separador punto y coma)
  async csv(desde: string, hasta: string): Promise<string> {
    const filas = await this.filas(desde, hasta);
    const lineas = [['Fecha', 'Cliente', 'Servicio', 'Metodo', 'Monto']];
    for (const f of filas) lineas.push([String(f.dia).slice(0, 10), f.cliente, f.servicio, f.metodo, String(f.monto)]);
    return '\uFEFF' + lineas.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  }
}
