//req 3 programa de fidelidad: cada n visitas pagadas y verificadas se gana un premio (acumulable, no transferible)
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AjusteDto, CanjeDto, ReglasDto, TextoDto } from './dto/fidelidad.dto.js';

@Injectable()
export class FidelidadService {
  constructor(private ds: DataSource) {}

  // ---------- reglas y textos (el dueño los edita) ----------
  async reglas(): Promise<any> {
    const [reglas] = await this.ds.query('SELECT * FROM fidelidad_reglas WHERE id = 1');
    return reglas;
  }

  async guardarReglas(dto: ReglasDto): Promise<object> {
    await this.ds.query(
      `UPDATE fidelidad_reglas SET activo = ?, titulo = ?, visitas_por_premio = ?, criterio = ?, vigencia_meses = ?,
         maximo_acumulado = ?, confirmar_dias = ? WHERE id = 1`,
      [dto.activo, dto.titulo, dto.visitas_por_premio, dto.criterio, dto.vigencia_meses, dto.maximo_acumulado, dto.confirmar_dias],
    );
    return { mensaje: 'reglas guardadas' };
  }

  async textos(todos: boolean): Promise<object[]> {
    const donde = todos ? '' : 'WHERE visible = 1';
    return await this.ds.query(`SELECT * FROM fidelidad_textos ${donde} ORDER BY orden, id`);
  }

  async crearTexto(dto: TextoDto): Promise<object> {
    const r = await this.ds.query('INSERT INTO fidelidad_textos (texto, orden, visible) VALUES (?, ?, ?)', [dto.texto, dto.orden ?? 0, dto.visible ?? 1]);
    return { id: r.insertId };
  }

  async actualizarTexto(id: number, dto: TextoDto): Promise<object> {
    const r = await this.ds.query('UPDATE fidelidad_textos SET texto = ?, orden = ?, visible = ? WHERE id = ?', [dto.texto, dto.orden ?? 0, dto.visible ?? 1, id]);
    if (r.affectedRows === 0) throw new NotFoundException(`texto ${id} no existe`);
    return { mensaje: 'texto actualizado' };
  }

  async quitarTexto(id: number): Promise<object> {
    await this.ds.query('DELETE FROM fidelidad_textos WHERE id = ?', [id]);
    return { mensaje: 'texto eliminado' };
  }

  // ---------- visitas que cuentan ----------
  // una visita cuenta si: fue atendida, tuvo costo, no fue canje, el pago fue verificado por el dueño
  // y el cliente la confirmo (o es un cliente sin cuenta, o ya paso el plazo de confirmacion)
  private async visitasValidas(clienteId: number, confirmarDias: number): Promise<any[]> {
    return await this.ds.query(
      `SELECT r.id, r.servicio_id, r.fecha FROM reservas r
       JOIN clientes c ON c.id = r.cliente_id
       WHERE r.cliente_id = ? AND r.eliminado = 0 AND r.estado = 'atendida' AND r.precio > 0 AND r.canje_id IS NULL
         AND EXISTS (SELECT 1 FROM pagos p WHERE p.reserva_id = r.id AND p.estado = 'verificado')
         AND (r.confirmado_cliente = 1 OR c.usuario_id IS NULL OR r.fecha <= CURRENT_DATE - ?::int)
       ORDER BY r.fecha, r.hora, r.id`,
      [clienteId, confirmarDias],
    );
  }

  private async totalAjustes(clienteId: number): Promise<number> {
    const [fila] = await this.ds.query('SELECT COALESCE(SUM(visitas), 0) AS total FROM fidelidad_ajustes WHERE cliente_id = ?', [clienteId]);
    return Number(fila.total);
  }

  // elige el servicio del premio: el mas pedido en esas visitas (empate: el mas barato) o el mas barato
  private async elegirServicio(ventana: any[], criterio: string): Promise<any> {
    const servicios = await this.ds.query('SELECT id, precio FROM servicios WHERE eliminado = 0 AND visible = 1');
    const precios = new Map<number, number>(servicios.map((s) => [s.id, Number(s.precio)]));
    const masBarato = [...servicios].sort((a, b) => a.precio - b.precio)[0];
    if (ventana.length === 0) return masBarato;

    const cuenta = new Map<number, number>();
    for (const v of ventana) cuenta.set(v.servicio_id, (cuenta.get(v.servicio_id) ?? 0) + 1);
    let mejor = [...cuenta.keys()][0];
    for (const [id, veces] of cuenta) {
      const precioId = precios.get(id) ?? 0;
      const precioMejor = precios.get(mejor) ?? 0;
      if (criterio === 'minimo') {
        if (precioId < precioMejor) mejor = id;
      } else if (veces > cuenta.get(mejor) || (veces === cuenta.get(mejor) && precioId < precioMejor)) {
        mejor = id;
      }
    }
    return servicios.find((s) => s.id === mejor) ?? masBarato;
  }

  // crea los premios que faltan y vence los que ya pasaron su fecha
  async evaluar(clienteId: number): Promise<void> {
    const reglas = await this.reglas();
    if (!reglas.activo) return;
    await this.ds.query("UPDATE fidelidad_premios SET estado = 'vencido' WHERE cliente_id = ? AND estado = 'disponible' AND vence_en < CURRENT_DATE", [clienteId]);

    const validas = await this.visitasValidas(clienteId, reglas.confirmar_dias);
    const visitas = validas.length + (await this.totalAjustes(clienteId));
    const n = reglas.visitas_por_premio;
    const ganados = Math.floor(visitas / n);

    const [creados] = await this.ds.query('SELECT COUNT(*) AS total FROM fidelidad_premios WHERE cliente_id = ?', [clienteId]);
    const [libres] = await this.ds.query("SELECT COUNT(*) AS total FROM fidelidad_premios WHERE cliente_id = ? AND estado IN ('disponible', 'en_canje')", [clienteId]);
    let hechos = Number(creados.total);
    let acumulados = Number(libres.total);

    while (hechos < ganados && (reglas.maximo_acumulado === 0 || acumulados < reglas.maximo_acumulado)) {
      let ventana = validas.slice(hechos * n, (hechos + 1) * n);
      if (ventana.length === 0) ventana = validas.slice(-n);
      const servicio = await this.elegirServicio(ventana, reglas.criterio);
      await this.ds.query(
        `INSERT INTO fidelidad_premios (cliente_id, servicio_id, valor, ciclo, vence_en)
         VALUES (?, ?, ?, ?, CURRENT_DATE + (?::int * INTERVAL '1 month'))`,
        [clienteId, servicio.id, servicio.precio, hechos + 1, reglas.vigencia_meses],
      );
      hechos++;
      acumulados++;
    }
  }

  // ---------- resumen para el cliente (o para el dueño viendo a un cliente) ----------
  async resumen(clienteId: number): Promise<any> {
    const reglas = await this.reglas();
    const textos = await this.textos(false);
    if (!reglas.activo) return { activo: 0, titulo: reglas.titulo, textos };

    await this.evaluar(clienteId);
    const validas = await this.visitasValidas(clienteId, reglas.confirmar_dias);
    const visitas = validas.length + (await this.totalAjustes(clienteId));
    const n = reglas.visitas_por_premio;

    const premios = await this.ds.query(
      `SELECT p.id, p.servicio_id, s.nombre AS servicio, p.valor, p.estado, p.ganado_en, p.vence_en, (p.vence_en - CURRENT_DATE) AS dias_restantes
       FROM fidelidad_premios p JOIN servicios s ON s.id = p.servicio_id WHERE p.cliente_id = ? ORDER BY p.id DESC LIMIT 20`,
      [clienteId],
    );
    const disponibles = premios.filter((p) => p.estado === 'disponible');
    const credito = disponibles.reduce((suma, p) => suma + Number(p.valor), 0);

    // servicios que ya puede canjear con lo acumulado. el mas caro que alcanza es el recomendado (a su favor)
    const opciones = await this.ds.query(
      'SELECT id AS servicio_id, nombre, precio, imagen FROM servicios WHERE eliminado = 0 AND visible = 1 AND precio <= ? ORDER BY precio DESC, id',
      [credito],
    );
    opciones.forEach((o, i) => (o.recomendado = i === 0));

    const canjes = await this.ds.query(
      `SELECT k.id, s.nombre AS servicio, k.valor_servicio, k.valor_premios, k.estado, k.nota, k.creado_en, k.resuelto_en
       FROM fidelidad_canjes k JOIN servicios s ON s.id = k.servicio_id WHERE k.cliente_id = ? ORDER BY k.id DESC LIMIT 20`,
      [clienteId],
    );

    return {
      activo: 1,
      titulo: reglas.titulo,
      visitas,
      visitas_por_premio: n,
      progreso: visitas % n,
      faltan: n - (visitas % n),
      premios,
      disponibles: disponibles.length,
      credito,
      opciones,
      canje_pendiente: canjes.some((c) => c.estado === 'solicitado'),
      canjes,
      historial: await this.historial(clienteId, reglas.confirmar_dias),
      reglas: {
        vigencia_meses: reglas.vigencia_meses,
        maximo_acumulado: reglas.maximo_acumulado,
        confirmar_dias: reglas.confirmar_dias,
        criterio: reglas.criterio,
      },
      textos,
    };
  }

  // lista las atenciones y explica por que cuentan o no
  private async historial(clienteId: number, confirmarDias: number): Promise<object[]> {
    const filas = await this.ds.query(
      `SELECT r.id, r.fecha, s.nombre AS servicio, r.precio, r.canje_id, r.confirmado_cliente, c.usuario_id,
         (SELECT p.estado FROM pagos p WHERE p.reserva_id = r.id ORDER BY p.id DESC LIMIT 1) AS pago_estado,
         (r.fecha <= CURRENT_DATE - ?::int) AS paso_plazo
       FROM reservas r JOIN servicios s ON s.id = r.servicio_id JOIN clientes c ON c.id = r.cliente_id
       WHERE r.cliente_id = ? AND r.eliminado = 0 AND r.estado = 'atendida' ORDER BY r.fecha DESC, r.hora DESC LIMIT 30`,
      [confirmarDias, clienteId],
    );
    return filas.map((f) => {
      let motivo = '';
      if (f.canje_id) motivo = 'Fue un canje gratis, no suma';
      else if (Number(f.precio) <= 0) motivo = 'No tuvo costo, no suma';
      else if (f.pago_estado === 'pendiente') motivo = 'Falta que la barbería verifique tu pago';
      else if (f.pago_estado !== 'verificado') motivo = 'Falta registrar y verificar el pago';
      else if (!(f.confirmado_cliente || f.usuario_id === null || f.paso_plazo)) motivo = 'Falta que confirmes tu atención';
      return { id: f.id, fecha: f.fecha, servicio: f.servicio, precio: f.precio, cuenta: motivo === '', motivo };
    });
  }

  // resumen corto que se muestra al iniciar sesion
  async aviso(clienteId: number): Promise<object> {
    const r = await this.resumen(clienteId);
    if (!r.activo) return { activo: 0 };
    return {
      activo: 1,
      premios_disponibles: r.disponibles,
      credito: r.credito,
      faltan: r.faltan,
      recomendado: r.opciones[0] ?? null,
      por_vencer: r.premios.filter((p) => p.estado === 'disponible' && p.dias_restantes <= 30).length,
      por_confirmar: r.historial.filter((h) => h.motivo.includes('confirmes')).length,
      pagos_pendientes: r.historial.filter((h) => h.motivo.includes('verifique')).length,
    };
  }

  // ---------- canjes ----------
  async solicitarCanje(clienteId: number, dto: CanjeDto): Promise<object> {
    const reglas = await this.reglas();
    if (!reglas.activo) throw new BadRequestException('el programa de fidelidad no esta activo');
    await this.evaluar(clienteId);

    const [pendiente] = await this.ds.query("SELECT id FROM fidelidad_canjes WHERE cliente_id = ? AND estado = 'solicitado'", [clienteId]);
    if (pendiente) throw new BadRequestException('ya tienes un canje solicitado, espera la respuesta de la barberia');
    const [servicio] = await this.ds.query('SELECT id, precio FROM servicios WHERE id = ? AND eliminado = 0 AND visible = 1', [dto.servicio_id]);
    if (!servicio) throw new NotFoundException('el servicio no existe');

    const premios = await this.ds.query("SELECT id, valor FROM fidelidad_premios WHERE cliente_id = ? AND estado = 'disponible' ORDER BY vence_en, id", [clienteId]);
    const credito = premios.reduce((suma, p) => suma + Number(p.valor), 0);
    if (credito < Number(servicio.precio)) throw new BadRequestException('tus premios no alcanzan para este servicio');

    // se usan los premios que vencen primero hasta cubrir el precio
    const elegidos = [];
    let suma = 0;
    for (const p of premios) {
      if (suma >= Number(servicio.precio)) break;
      elegidos.push(p.id);
      suma += Number(p.valor);
    }
    const r = await this.ds.query('INSERT INTO fidelidad_canjes (cliente_id, servicio_id, valor_servicio, valor_premios) VALUES (?, ?, ?, ?)', [
      clienteId,
      servicio.id,
      servicio.precio,
      suma,
    ]);
    await this.ds.query(`UPDATE fidelidad_premios SET estado = 'en_canje', canje_id = ? WHERE id IN (${elegidos.map(() => '?').join(',')})`, [r.insertId, ...elegidos]);
    return { id: r.insertId, mensaje: 'canje solicitado: el dueño lo aprobara en la barberia' };
  }

  // el premio vuelve a estar disponible
  private async liberar(canjeId: number, estado: string, nota?: string) {
    await this.ds.query("UPDATE fidelidad_premios SET estado = 'disponible', canje_id = NULL WHERE canje_id = ? AND estado = 'en_canje'", [canjeId]);
    await this.ds.query('UPDATE fidelidad_canjes SET estado = ?, nota = ?, resuelto_en = LOCALTIMESTAMP(0) WHERE id = ?', [estado, nota ?? null, canjeId]);
  }

  async cancelarCanje(clienteId: number, id: number): Promise<object> {
    const [canje] = await this.ds.query("SELECT id FROM fidelidad_canjes WHERE id = ? AND cliente_id = ? AND estado = 'solicitado'", [id, clienteId]);
    if (!canje) throw new NotFoundException('no hay un canje solicitado con ese numero');
    await this.liberar(id, 'cancelado');
    return { mensaje: 'canje cancelado, tus premios siguen disponibles' };
  }

  async canjes(estado?: string): Promise<object[]> {
    const donde = estado ? 'WHERE k.estado = ?' : '';
    return await this.ds.query(
      `SELECT k.id, k.cliente_id, c.nombre AS cliente, c.celular, s.nombre AS servicio, k.valor_servicio, k.valor_premios, k.estado, k.nota, k.creado_en
       FROM fidelidad_canjes k JOIN clientes c ON c.id = k.cliente_id JOIN servicios s ON s.id = k.servicio_id
       ${donde} ORDER BY k.id DESC LIMIT 100`,
      estado ? [estado] : [],
    );
  }

  // el dueño aprueba cuando entrega el servicio gratis. se anota como atencion sin costo
  async aprobarCanje(id: number): Promise<object> {
    const [canje] = await this.ds.query("SELECT * FROM fidelidad_canjes WHERE id = ? AND estado = 'solicitado'", [id]);
    if (!canje) throw new NotFoundException('no hay un canje solicitado con ese numero');
    await this.ds.query("UPDATE fidelidad_premios SET estado = 'canjeado' WHERE canje_id = ?", [id]);
    await this.ds.query("UPDATE fidelidad_canjes SET estado = 'aprobado', resuelto_en = LOCALTIMESTAMP(0) WHERE id = ?", [id]);
    await this.ds.query(
      `INSERT INTO reservas (cliente_id, servicio_id, fecha, hora, estado, origen, precio, canje_id, confirmado_cliente)
       VALUES (?, ?, CURRENT_DATE, LOCALTIME(0), 'atendida', 'presencial', 0, ?, 1)`,
      [canje.cliente_id, canje.servicio_id, id],
    );
    return { mensaje: 'canje aprobado' };
  }

  async rechazarCanje(id: number, nota?: string): Promise<object> {
    const [canje] = await this.ds.query("SELECT id FROM fidelidad_canjes WHERE id = ? AND estado = 'solicitado'", [id]);
    if (!canje) throw new NotFoundException('no hay un canje solicitado con ese numero');
    await this.liberar(id, 'rechazado', nota);
    return { mensaje: 'canje rechazado, los premios vuelven al cliente' };
  }

  // el dueño pide un canje por un cliente (por ejemplo uno sin internet)
  async solicitarParaCliente(clienteId: number, dto: CanjeDto): Promise<object> {
    return await this.solicitarCanje(clienteId, dto);
  }

  // ajuste manual de visitas (ejemplo: tarjeta de papel de un cliente sin internet)
  async ajustar(dto: AjusteDto, usuarioId: number): Promise<object> {
    const [cliente] = await this.ds.query('SELECT id FROM clientes WHERE id = ? AND eliminado = 0', [dto.cliente_id]);
    if (!cliente) throw new NotFoundException('el cliente no existe');
    await this.ds.query('INSERT INTO fidelidad_ajustes (cliente_id, visitas, motivo, creado_por) VALUES (?, ?, ?, ?)', [dto.cliente_id, dto.visitas, dto.motivo, usuarioId]);
    await this.evaluar(dto.cliente_id);
    return { mensaje: 'ajuste guardado' };
  }
}
