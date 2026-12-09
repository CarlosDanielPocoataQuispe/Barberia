//req 3 pagos: el cliente avisa su pago, el dueño lo verifica o cobra directo. caja diaria
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { FidelidadService } from '../fidelidad/fidelidad.service.js';
import { fechaDeHoy } from '../comun/utilidades.js';
import { AvisarPagoDto, CobrarDto } from './dto/pagos.dto.js';

@Injectable()
export class PagosService {
  constructor(
    private ds: DataSource,
    private fidelidad: FidelidadService,
  ) {}

  // el cliente avisa que pago (qr, transferencia, etc). queda pendiente hasta que el dueño verifique
  async avisar(usuario: any, dto: AvisarPagoDto): Promise<object> {
    const [reserva] = await this.ds.query('SELECT id, cliente_id, precio, estado FROM reservas WHERE id = ? AND eliminado = 0', [dto.reserva_id]);
    if (!reserva || reserva.cliente_id !== usuario.cliente_id) throw new NotFoundException('la cita no existe');
    if (reserva.estado === 'cancelada') throw new BadRequestException('la cita esta cancelada');
    if (Number(reserva.precio) <= 0) throw new BadRequestException('esta atencion no tiene costo');

    const [existente] = await this.ds.query("SELECT estado FROM pagos WHERE reserva_id = ? AND estado IN ('pendiente', 'verificado')", [dto.reserva_id]);
    if (existente) {
      throw new BadRequestException(existente.estado === 'verificado' ? 'este pago ya fue verificado' : 'ya avisaste tu pago, espera la verificacion');
    }
    await this.ds.query(
      "INSERT INTO pagos (reserva_id, metodo, monto, referencia, estado, registrado_por, dia) VALUES (?, ?, ?, ?, 'pendiente', 'cliente', CURRENT_DATE)",
      [dto.reserva_id, dto.metodo, reserva.precio, dto.referencia ?? null],
    );
    return { mensaje: 'pago avisado, la barberia lo verificara' };
  }

  // el dueño cobra una cita: queda verificada y la cita pasa a atendida
  async cobrar(usuarioId: number, dto: CobrarDto): Promise<object> {
    const [reserva] = await this.ds.query('SELECT id, cliente_id, precio, estado FROM reservas WHERE id = ? AND eliminado = 0', [dto.reserva_id]);
    if (!reserva) throw new NotFoundException('la cita no existe');
    if (reserva.estado === 'cancelada') throw new BadRequestException('la cita esta cancelada');

    const [existente] = await this.ds.query("SELECT id, estado FROM pagos WHERE reserva_id = ? AND estado IN ('pendiente', 'verificado')", [dto.reserva_id]);
    if (existente && existente.estado === 'verificado') throw new BadRequestException('esta cita ya esta cobrada');

    if (existente) {
      await this.ds.query("UPDATE pagos SET metodo = ?, estado = 'verificado', verificado_en = LOCALTIMESTAMP(0), verificado_por = ? WHERE id = ?", [dto.metodo, usuarioId, existente.id]);
    } else {
      await this.ds.query(
        `INSERT INTO pagos (reserva_id, metodo, monto, referencia, estado, registrado_por, dia, verificado_en, verificado_por)
         VALUES (?, ?, ?, ?, 'verificado', 'dueno', CURRENT_DATE, LOCALTIMESTAMP(0), ?)`,
        [dto.reserva_id, dto.metodo, reserva.precio, dto.referencia ?? null, usuarioId],
      );
    }
    await this.marcarAtendida(reserva.id, reserva.cliente_id);
    return { mensaje: 'cobro registrado' };
  }

  // marca la cita como atendida. si el cliente no tiene cuenta, se da por confirmada
  private async marcarAtendida(reservaId: number, clienteId: number) {
    await this.ds.query(
      `UPDATE reservas r SET estado = 'atendida', confirmado_cliente = CASE WHEN c.usuario_id IS NULL THEN 1 ELSE r.confirmado_cliente END
       FROM clientes c WHERE c.id = r.cliente_id AND r.id = ? AND r.estado IN ('pendiente', 'confirmada', 'atendida')`,
      [reservaId],
    );
    await this.fidelidad.evaluar(clienteId);
  }

  async pendientes(): Promise<object[]> {
    return await this.ds.query(
      `SELECT p.id, p.reserva_id, p.metodo, p.monto, p.referencia, p.dia, c.nombre AS cliente, c.celular, s.nombre AS servicio, r.fecha
       FROM pagos p JOIN reservas r ON r.id = p.reserva_id JOIN clientes c ON c.id = r.cliente_id JOIN servicios s ON s.id = r.servicio_id
       WHERE p.estado = 'pendiente' ORDER BY p.id`,
    );
  }

  async verificar(usuarioId: number, id: number): Promise<object> {
    const [pago] = await this.ds.query("SELECT p.id, p.reserva_id, r.cliente_id FROM pagos p JOIN reservas r ON r.id = p.reserva_id WHERE p.id = ? AND p.estado = 'pendiente'", [id]);
    if (!pago) throw new NotFoundException('no hay un pago pendiente con ese numero');
    await this.ds.query("UPDATE pagos SET estado = 'verificado', verificado_en = LOCALTIMESTAMP(0), verificado_por = ? WHERE id = ?", [usuarioId, id]);
    await this.marcarAtendida(pago.reserva_id, pago.cliente_id);
    return { mensaje: 'pago verificado' };
  }

  async rechazar(usuarioId: number, id: number): Promise<object> {
    const resultado = await this.ds.query("UPDATE pagos SET estado = 'rechazado', verificado_en = LOCALTIMESTAMP(0), verificado_por = ? WHERE id = ? AND estado = 'pendiente'", [usuarioId, id]);
    if (resultado.affectedRows === 0) throw new NotFoundException('no hay un pago pendiente con ese numero');
    return { mensaje: 'pago rechazado, el cliente puede avisar de nuevo' };
  }

  // ---------- caja diaria ----------
  async caja(fecha: string): Promise<object> {
    const dia = fecha || fechaDeHoy();
    const cobros = await this.ds.query(
      `SELECT p.id, p.metodo, p.monto, p.referencia, TO_CHAR(p.creado_en, 'HH24:MI') AS hora, c.nombre AS cliente, s.nombre AS servicio
       FROM pagos p JOIN reservas r ON r.id = p.reserva_id JOIN clientes c ON c.id = r.cliente_id JOIN servicios s ON s.id = r.servicio_id
       WHERE p.estado = 'verificado' AND p.dia = ? ORDER BY p.id`,
      [dia],
    );
    const por_metodo: Record<string, number> = {};
    let total = 0;
    for (const c of cobros) {
      por_metodo[c.metodo] = (por_metodo[c.metodo] ?? 0) + Number(c.monto);
      total += Number(c.monto);
    }
    const [cierre] = await this.ds.query('SELECT id FROM cierres_caja WHERE fecha = ?', [dia]);
    return { fecha: dia, cobros, por_metodo, total, cerrada: !!cierre };
  }

  async cerrarCaja(fecha: string): Promise<object> {
    const resumen: any = await this.caja(fecha);
    if (resumen.cobros.length === 0) throw new BadRequestException('no hay cobros para cerrar ese dia');
    await this.ds.query(
      'INSERT INTO cierres_caja (fecha, total, cobros) VALUES (?, ?, ?) ON CONFLICT (fecha) DO UPDATE SET total = EXCLUDED.total, cobros = EXCLUDED.cobros',
      [fecha, resumen.total, resumen.cobros.length],
    );
    return { mensaje: 'caja cerrada' };
  }

  async cierres(): Promise<object[]> {
    return await this.ds.query('SELECT fecha, total, cobros FROM cierres_caja ORDER BY fecha DESC LIMIT 10');
  }
}
