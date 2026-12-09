//req 3 horarios de atencion, bloqueos, horas libres y estado del local (abierto o cerrado)
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { aHora, aMinutos, fechaDeHoy, fechaTexto } from '../comun/utilidades.js';
import { CreateBloqueoDto, GuardarHorariosDto } from './dto/horarios.dto.js';

const NOMBRES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

@Injectable()
export class HorariosService {
  constructor(private ds: DataSource) {}

  async obtener() {
    const dias = await this.ds.query(
      `SELECT dia_semana, atiende, LEFT(abre::text, 5) AS abre, LEFT(cierra::text, 5) AS cierra
       FROM horarios ORDER BY dia_semana`,
    );
    const [fila] = await this.ds.query("SELECT valor FROM contenido WHERE clave = 'intervalo_min'");
    return { dias, intervalo_min: Number(fila?.valor ?? 30) };
  }

  async guardar(dto: GuardarHorariosDto): Promise<object> {
    for (const d of dto.dias) {
      if (d.atiende && aMinutos(d.abre) >= aMinutos(d.cierra)) {
        throw new BadRequestException(`${NOMBRES[d.dia_semana]}: la apertura debe ser antes del cierre`);
      }
      await this.ds.query('UPDATE horarios SET atiende = ?, abre = ?, cierra = ? WHERE dia_semana = ?', [
        d.atiende,
        d.abre,
        d.cierra,
        d.dia_semana,
      ]);
    }
    await this.ds.query("UPDATE contenido SET valor = ? WHERE clave = 'intervalo_min'", [String(dto.intervalo_min)]);
    return { mensaje: 'horario guardado' };
  }

  // devuelve las horas del dia: [{ hora, libre }]. "ignorar" sirve para cambiar una reserva sin chocar consigo misma
  async horasDelDia(fecha: string, ignorarReserva = 0): Promise<{ hora: string; libre: boolean }[]> {
    const horario = await this.obtener();
    const dia = horario.dias.find((d) => d.dia_semana === new Date(fecha + 'T12:00:00').getDay());
    if (!dia || !dia.atiende) return [];

    const [diaBloqueado] = await this.ds.query('SELECT id FROM bloqueos WHERE fecha = ? AND hora IS NULL', [fecha]);
    if (diaBloqueado) return [];

    const ocupadas = await this.ds.query(
      `SELECT LEFT(hora::text, 5) AS hora FROM reservas
       WHERE fecha = ? AND eliminado = 0 AND estado NOT IN ('cancelada', 'no_vino') AND id <> ?`,
      [fecha, ignorarReserva],
    );
    const bloqueadas = await this.ds.query("SELECT LEFT(hora::text, 5) AS hora FROM bloqueos WHERE fecha = ? AND hora IS NOT NULL", [fecha]);
    const noLibres = new Set([...ocupadas, ...bloqueadas].map((x) => x.hora));

    const ahora = new Date();
    const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
    const horas = [];
    for (let m = aMinutos(dia.abre); m + horario.intervalo_min <= aMinutos(dia.cierra); m += horario.intervalo_min) {
      const hora = aHora(m);
      const pasada = fecha === fechaDeHoy() && m <= minutosAhora;
      horas.push({ hora, libre: !noLibres.has(hora) && !pasada });
    }
    return horas;
  }

  // busca el primer turno libre en los proximos 7 dias
  private async proximoTurno() {
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const fecha = fechaTexto(d);
      const libre = (await this.horasDelDia(fecha)).find((x) => x.libre);
      if (libre) return { fecha, hora: libre.hora, cuando: i === 0 ? 'hoy' : i === 1 ? 'mañana' : fecha };
    }
    return null;
  }

  // texto como "lunes a sabado · 09:00 a 19:00"
  private textoHorario(dias: any[]): string {
    const orden = [1, 2, 3, 4, 5, 6, 0];
    const abiertos = orden.map((n) => dias.find((d) => d.dia_semana === n)).filter((d) => d && d.atiende);
    if (abiertos.length === 0) return 'Cerrado';
    const grupos: any[] = [];
    for (const d of abiertos) {
      const ultimo = grupos[grupos.length - 1];
      const seguido = ultimo && orden.indexOf(d.dia_semana) === orden.indexOf(ultimo.hasta) + 1;
      if (seguido && ultimo.abre === d.abre && ultimo.cierra === d.cierra) ultimo.hasta = d.dia_semana;
      else grupos.push({ desde: d.dia_semana, hasta: d.dia_semana, abre: d.abre, cierra: d.cierra });
    }
    return grupos
      .map((g) => (g.desde === g.hasta ? NOMBRES[g.desde] : `${NOMBRES[g.desde]} a ${NOMBRES[g.hasta]}`) + ` · ${g.abre} a ${g.cierra}`)
      .join(' | ');
  }

  //req 14 estado publico: abierto ahora, horario en texto y proximo turno
  async estado() {
    const horario = await this.obtener();
    const ahora = new Date();
    const minutos = ahora.getHours() * 60 + ahora.getMinutes();
    const hoy = horario.dias.find((d) => d.dia_semana === ahora.getDay());
    const [cerradoHoy] = await this.ds.query('SELECT id FROM bloqueos WHERE fecha = ? AND hora IS NULL', [fechaDeHoy()]);
    const textoHorario = this.textoHorario(horario.dias);

    let abierto = false;
    let texto = `Cerrado · ${textoHorario}`;
    if (hoy && hoy.atiende && !cerradoHoy) {
      if (minutos >= aMinutos(hoy.abre) && minutos < aMinutos(hoy.cierra)) {
        abierto = true;
        texto = `Abierto ahora · cierra a las ${hoy.cierra}`;
      } else if (minutos < aMinutos(hoy.abre)) {
        texto = `Cerrado · abre hoy a las ${hoy.abre}`;
      }
    }
    const abiertos = horario.dias.filter((d) => d.atiende);
    const horasPorDia = abiertos.length ? Math.max(...abiertos.map((d) => Math.round((aMinutos(d.cierra) - aMinutos(d.abre)) / 60))) : 0;
    return {
      abierto,
      texto,
      texto_horario: textoHorario,
      proximo_turno: await this.proximoTurno(),
      dias_atencion: abiertos.length,
      horas_por_dia: horasPorDia,
    };
  }

  async bloqueos(): Promise<object[]> {
    return await this.ds.query("SELECT id, fecha, LEFT(hora::text, 5) AS hora, motivo FROM bloqueos WHERE fecha >= CURRENT_DATE ORDER BY fecha, hora");
  }

  async crearBloqueo(dto: CreateBloqueoDto): Promise<object> {
    if (dto.fecha < fechaDeHoy()) throw new BadRequestException('la fecha no puede ser pasada');
    const resultado = await this.ds.query('INSERT INTO bloqueos (fecha, hora, motivo) VALUES (?, ?, ?)', [dto.fecha, dto.hora ?? null, dto.motivo ?? null]);
    return { id: resultado.insertId };
  }

  async quitarBloqueo(id: number): Promise<object> {
    const resultado = await this.ds.query('DELETE FROM bloqueos WHERE id = ?', [id]);
    if (resultado.affectedRows === 0) throw new NotFoundException(`bloqueo ${id} no existe`);
    return { mensaje: 'bloqueo quitado' };
  }
}
