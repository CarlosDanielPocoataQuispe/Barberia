//req 3 promociones del dueño con eliminacion logica, stock y fecha limite
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { fechaDeHoy } from '../comun/utilidades.js';
import { CreatePromocionDto } from './dto/create-promocion.dto.js';
import { UpdatePromocionDto } from './dto/update-promocion.dto.js';

// consulta base: calcula el estado de cada promocion
const CONSULTA = `
  SELECT p.*, s.nombre AS servicio, s.precio AS precio_normal, (p.stock - p.canjeadas) AS stock_restante,
    CASE WHEN p.activa = 0 THEN 'pausada'
         WHEN CURRENT_DATE < p.fecha_inicio THEN 'por empezar'
         WHEN CURRENT_DATE > p.fecha_fin THEN 'vencida'
         WHEN p.stock - p.canjeadas <= 0 THEN 'agotada'
         ELSE 'vigente' END AS estado
  FROM promociones p JOIN servicios s ON s.id = p.servicio_id
  WHERE p.eliminada = 0`;

@Injectable()
export class PromocionesService {
  constructor(private ds: DataSource) {}

  async vigentes(): Promise<object[]> {
    return await this.ds.query(`SELECT * FROM (${CONSULTA}) t WHERE t.estado = 'vigente' ORDER BY t.fecha_fin`);
  }

  async todas(): Promise<object[]> {
    return await this.ds.query(`${CONSULTA} ORDER BY p.id DESC`);
  }

  async findOne(id: number): Promise<any> {
    const [promocion] = await this.ds.query(`${CONSULTA} AND p.id = ?`, [id]);
    if (!promocion) throw new NotFoundException(`promocion ${id} no existe`);
    return promocion;
  }

  //req 6 reglas que no se pueden poner en el dto
  private async revisar(datos: any, esNueva: boolean) {
    const [servicio] = await this.ds.query('SELECT precio FROM servicios WHERE id = ? AND eliminado = 0', [datos.servicio_id]);
    if (!servicio) throw new BadRequestException('el servicio no existe');
    if (Number(datos.precio_promo) >= Number(servicio.precio)) {
      throw new BadRequestException(`el precio de la promocion debe ser menor al normal (${servicio.precio})`);
    }
    if (datos.fecha_fin < datos.fecha_inicio) throw new BadRequestException('la fecha limite no puede ser antes del inicio');
    if (esNueva && datos.fecha_fin < fechaDeHoy()) throw new BadRequestException('la fecha limite ya paso');
  }

  async create(dto: CreatePromocionDto): Promise<object> {
    await this.revisar(dto, true);
    const resultado = await this.ds.query(
      `INSERT INTO promociones (ocasion, titulo, descripcion, servicio_id, precio_promo, stock, fecha_inicio, fecha_fin, imagen, activa)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [dto.ocasion, dto.titulo.trim(), dto.descripcion ?? null, dto.servicio_id, dto.precio_promo, dto.stock, dto.fecha_inicio, dto.fecha_fin, dto.imagen ?? null, dto.activa ?? 1],
    );
    return await this.findOne(resultado.insertId);
  }

  async update(id: number, dto: UpdatePromocionDto): Promise<object> {
    const actual = await this.findOne(id);
    const datos = { ...actual, ...dto };
    await this.revisar(datos, false);
    if (datos.stock < actual.canjeadas) throw new BadRequestException(`el stock no puede ser menor a lo ya usado (${actual.canjeadas})`);
    await this.ds.query(
      `UPDATE promociones SET ocasion = ?, titulo = ?, descripcion = ?, servicio_id = ?, precio_promo = ?, stock = ?,
         fecha_inicio = ?, fecha_fin = ?, imagen = ?, activa = ? WHERE id = ?`,
      [datos.ocasion, datos.titulo, datos.descripcion, datos.servicio_id, datos.precio_promo, datos.stock, datos.fecha_inicio, datos.fecha_fin, datos.imagen, datos.activa, id],
    );
    return await this.findOne(id);
  }

  async pausar(id: number, activa: number): Promise<object> {
    await this.findOne(id);
    await this.ds.query('UPDATE promociones SET activa = ? WHERE id = ?', [activa ? 1 : 0, id]);
    return { mensaje: activa ? 'promocion activada' : 'promocion pausada' };
  }

  //req 3 eliminacion logica
  async remove(id: number): Promise<object> {
    await this.findOne(id);
    await this.ds.query('UPDATE promociones SET eliminada = 1 WHERE id = ?', [id]);
    return { mensaje: 'promocion eliminada' };
  }

  // la usa reservas: valida que siga vigente y baja el stock en 1
  async validarYCanjear(id: number, servicioId: number): Promise<any> {
    const [promocion] = await this.ds.query(`SELECT * FROM (${CONSULTA}) t WHERE t.id = ?`, [id]);
    if (!promocion || promocion.estado !== 'vigente') throw new BadRequestException('la promocion ya no esta disponible');
    if (promocion.servicio_id !== servicioId) throw new BadRequestException('la promocion es para otro servicio');
    const resultado = await this.ds.query('UPDATE promociones SET canjeadas = canjeadas + 1 WHERE id = ? AND canjeadas < stock', [id]);
    if (resultado.affectedRows === 0) throw new BadRequestException('la promocion se agoto');
    return promocion;
  }

  // la usa reservas al cancelar: el stock vuelve
  async devolver(id: number): Promise<void> {
    await this.ds.query('UPDATE promociones SET canjeadas = GREATEST(canjeadas - 1, 0) WHERE id = ?', [id]);
  }
}
