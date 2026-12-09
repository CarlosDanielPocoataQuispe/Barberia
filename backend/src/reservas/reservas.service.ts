//req 3 crud de reservas (eliminacion logica), req 6 validaciones de fecha y hora
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { fechaDeHoy } from '../comun/utilidades.js';
import { HorariosService } from '../horarios/horarios.service.js';
import { PromocionesService } from '../promociones/promociones.service.js';
import { FidelidadService } from '../fidelidad/fidelidad.service.js';
import { PagosService } from '../pagos/pagos.service.js';
import { CreateReservaDto, PresencialDto, UpdateReservaDto } from './dto/reservas.dto.js';

// columnas que se devuelven siempre
const COLUMNAS = `r.id, r.fecha, LEFT(r.hora::text, 5) AS hora, r.estado, r.origen, r.precio, r.nota, r.confirmado_cliente,
  r.canje_id, r.promocion_id, r.servicio_id, c.id AS cliente_id, c.nombre AS cliente, c.celular, s.nombre AS servicio,
  pr.titulo AS promocion, p.id AS pago_id, p.estado AS pago_estado, p.metodo AS pago_metodo, p.referencia AS pago_referencia`;
const UNIONES = `FROM reservas r
  JOIN clientes c ON c.id = r.cliente_id
  JOIN servicios s ON s.id = r.servicio_id
  LEFT JOIN promociones pr ON pr.id = r.promocion_id
  LEFT JOIN pagos p ON p.id = (SELECT MAX(id) FROM pagos WHERE reserva_id = r.id)`;

@Injectable()
export class ReservasService {
  constructor(
    private ds: DataSource,
    private horarios: HorariosService,
    private promociones: PromocionesService,
    private fidelidad: FidelidadService,
    private pagos: PagosService,
  ) {}

  private clienteDe(usuario: any): number {
    if (!usuario.cliente_id) throw new BadRequestException('tu cuenta no tiene ficha de cliente');
    return usuario.cliente_id;
  }

  //req 6 revisa que la fecha y la hora esten libres
  private async revisarHora(fecha: string, hora: string, ignorar = 0) {
    if (fecha < fechaDeHoy()) throw new BadRequestException('la fecha no puede ser pasada');
    const horas = await this.horarios.horasDelDia(fecha, ignorar);
    if (horas.length === 0) throw new BadRequestException('ese dia no hay atencion, elige otro');
    if (!horas.find((h) => h.hora === hora && h.libre)) throw new BadRequestException('esa hora ya no esta disponible');
  }

  private async servicio(id: number): Promise<any> {
    const [servicio] = await this.ds.query('SELECT id, nombre, precio FROM servicios WHERE id = ? AND eliminado = 0', [id]);
    if (!servicio) throw new NotFoundException('el servicio no existe');
    return servicio;
  }

  private async buscar(id: number): Promise<any> {
    const [reserva] = await this.ds.query('SELECT * FROM reservas WHERE id = ? AND eliminado = 0', [id]);
    if (!reserva) throw new NotFoundException(`reserva ${id} no existe`);
    return reserva;
  }

  // ---------- cliente ----------
  async crear(usuario: any, dto: CreateReservaDto): Promise<object> {
    const clienteId = this.clienteDe(usuario);
    const servicio = await this.servicio(dto.servicio_id);
    await this.revisarHora(dto.fecha, dto.hora);

    let precio = servicio.precio;
    let promocionId = null;
    if (dto.promocion_id) {
      const promo = await this.promociones.validarYCanjear(dto.promocion_id, dto.servicio_id);
      precio = promo.precio_promo;
      promocionId = promo.id;
    }
    const r = await this.ds.query(
      `INSERT INTO reservas (cliente_id, servicio_id, fecha, hora, estado, origen, precio, promocion_id, nota)
       VALUES (?, ?, ?, ?, 'pendiente', 'web', ?, ?, ?)`,
      [clienteId, dto.servicio_id, dto.fecha, dto.hora, precio, promocionId, dto.nota ?? null],
    );
    return { id: r.insertId, mensaje: 'cita registrada, la barberia la confirmara' };
  }

  async mias(usuario: any): Promise<object[]> {
    return await this.ds.query(`SELECT ${COLUMNAS} ${UNIONES} WHERE r.cliente_id = ? AND r.eliminado = 0 ORDER BY r.fecha DESC, r.hora DESC`, [this.clienteDe(usuario)]);
  }

  async editar(usuario: any, id: number, dto: UpdateReservaDto): Promise<object> {
    const reserva = await this.buscar(id);
    if (reserva.cliente_id !== usuario.cliente_id) throw new NotFoundException(`reserva ${id} no existe`);
    if (!['pendiente', 'confirmada'].includes(reserva.estado)) throw new BadRequestException('esta cita ya no se puede editar');

    const servicioId = dto.servicio_id ?? reserva.servicio_id;
    const fecha = dto.fecha ?? String(reserva.fecha).slice(0, 10);
    const hora = dto.hora ?? String(reserva.hora).slice(0, 5);
    const servicio = await this.servicio(servicioId);
    await this.revisarHora(fecha, hora, id);

    // si tenia promocion y cambia de servicio, pierde la promocion y el stock vuelve
    let precio = reserva.precio;
    let promocionId = reserva.promocion_id;
    if (servicioId !== reserva.servicio_id) {
      if (promocionId) await this.promociones.devolver(promocionId);
      promocionId = null;
      precio = servicio.precio;
    }
    await this.ds.query('UPDATE reservas SET servicio_id = ?, fecha = ?, hora = ?, nota = ?, precio = ?, promocion_id = ? WHERE id = ?', [
      servicioId,
      fecha,
      hora,
      dto.nota ?? reserva.nota,
      precio,
      promocionId,
      id,
    ]);
    return { mensaje: 'cita actualizada' };
  }

  // cancela una cita: la puede cancelar su cliente o el dueño
  async cancelar(usuario: any, id: number): Promise<object> {
    const reserva = await this.buscar(id);
    if (usuario.rol === 'cliente' && reserva.cliente_id !== usuario.cliente_id) throw new NotFoundException(`reserva ${id} no existe`);
    if (reserva.estado === 'atendida') throw new BadRequestException('una cita atendida no se cancela');
    await this.anular(reserva);
    return { mensaje: 'cita cancelada' };
  }

  private async anular(reserva: any) {
    if (reserva.promocion_id && reserva.estado !== 'cancelada') await this.promociones.devolver(reserva.promocion_id);
    await this.ds.query("UPDATE reservas SET estado = 'cancelada' WHERE id = ?", [reserva.id]);
  }

  // el cliente confirma que si lo atendieron (cuenta para su fidelidad)
  async confirmarAtencion(usuario: any, id: number): Promise<object> {
    const reserva = await this.buscar(id);
    if (reserva.cliente_id !== usuario.cliente_id) throw new NotFoundException(`reserva ${id} no existe`);
    if (reserva.estado !== 'atendida') throw new BadRequestException('la cita todavia no fue atendida');
    await this.ds.query('UPDATE reservas SET confirmado_cliente = 1 WHERE id = ?', [id]);
    await this.fidelidad.evaluar(reserva.cliente_id);
    return { mensaje: 'gracias por confirmar tu atencion' };
  }

  // ---------- dueño ----------
  // periodo: hoy, semana, mes, proximas o todo
  async listar(periodo: string, estado: string): Promise<object[]> {
    const condiciones = ['r.eliminado = 0'];
    const valores: any[] = [];
    if (periodo === 'hoy') condiciones.push('r.fecha = CURRENT_DATE');
    if (periodo === 'semana') condiciones.push("DATE_TRUNC('week', r.fecha) = DATE_TRUNC('week', CURRENT_DATE)");
    if (periodo === 'mes') condiciones.push("DATE_TRUNC('month', r.fecha) = DATE_TRUNC('month', CURRENT_DATE)");
    if (periodo === 'proximas') condiciones.push('r.fecha >= CURRENT_DATE');
    if (estado) {
      condiciones.push('r.estado = ?');
      valores.push(estado);
    }
    return await this.ds.query(`SELECT ${COLUMNAS} ${UNIONES} WHERE ${condiciones.join(' AND ')} ORDER BY r.fecha, r.hora`, valores);
  }

  async cambiarEstado(id: number, estado: string): Promise<object> {
    const reserva = await this.buscar(id);
    if (estado === 'cancelada') {
      await this.anular(reserva);
      return { mensaje: 'cita cancelada' };
    }
    // al marcar atendida, un cliente sin cuenta se da por confirmado
    await this.ds.query(
      `UPDATE reservas r SET estado = ?, confirmado_cliente = CASE WHEN ?::text = 'atendida' AND c.usuario_id IS NULL THEN 1 ELSE r.confirmado_cliente END
       FROM clientes c WHERE c.id = r.cliente_id AND r.id = ?`,
      [estado, estado, id],
    );
    await this.fidelidad.evaluar(reserva.cliente_id);
    return { mensaje: 'estado actualizado' };
  }

  // atencion o cita anotada por el dueño: sirve para clientes que no usan internet
  async presencial(usuario: any, dto: PresencialDto): Promise<object> {
    let clienteId = dto.cliente_id;
    if (!clienteId) {
      if (!dto.nombre || !dto.celular) throw new BadRequestException('indica el cliente: nombre y celular');
      const [existente] = await this.ds.query('SELECT id FROM clientes WHERE celular = ? AND eliminado = 0', [dto.celular]);
      if (existente) clienteId = existente.id;
      else {
        const nuevo = await this.ds.query('INSERT INTO clientes (nombre, celular) VALUES (?, ?)', [dto.nombre.trim(), dto.celular]);
        clienteId = nuevo.insertId;
      }
    }
    const [cliente] = await this.ds.query('SELECT usuario_id FROM clientes WHERE id = ? AND eliminado = 0', [clienteId]);
    if (!cliente) throw new NotFoundException('el cliente no existe');
    const servicio = await this.servicio(dto.servicio_id);

    let fecha = dto.fecha;
    let hora = dto.hora;
    let estado = 'confirmada';
    if (dto.modo === 'ahora') {
      const ahora = new Date();
      fecha = fechaDeHoy();
      hora = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
      estado = 'atendida';
    } else {
      if (!fecha || !hora) throw new BadRequestException('indica la fecha y la hora de la cita');
      await this.revisarHora(fecha, hora);
    }
    const r = await this.ds.query(
      `INSERT INTO reservas (cliente_id, servicio_id, fecha, hora, estado, origen, precio, confirmado_cliente)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [clienteId, servicio.id, fecha, hora, estado, dto.origen ?? 'presencial', servicio.precio, cliente.usuario_id ? 0 : 1],
    );
    // si ya pago se registra el cobro (queda verificado y cuenta para la fidelidad)
    if (dto.modo === 'ahora' && dto.metodo) {
      await this.pagos.cobrar(usuario.id, { reserva_id: r.insertId, metodo: dto.metodo, referencia: dto.referencia });
    } else if (dto.modo === 'ahora') {
      await this.fidelidad.evaluar(clienteId);
    }
    return { id: r.insertId, cliente_id: clienteId, mensaje: dto.modo === 'ahora' ? 'atencion registrada' : 'cita registrada' };
  }

  //req 3 eliminacion logica
  async eliminar(id: number): Promise<object> {
    const reserva = await this.buscar(id);
    if (reserva.promocion_id && reserva.estado !== 'cancelada') await this.promociones.devolver(reserva.promocion_id);
    await this.ds.query('UPDATE reservas SET eliminado = 1 WHERE id = ?', [id]);
    return { mensaje: 'reserva eliminada' };
  }
}
