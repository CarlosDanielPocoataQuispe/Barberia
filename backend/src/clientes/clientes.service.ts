//req 3 clientes: los que tienen cuenta y los presenciales (sin internet, se buscan por celular)
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateClienteDto } from './dto/create-cliente.dto.js';
import { UpdateClienteDto } from './dto/update-cliente.dto.js';

@Injectable()
export class ClientesService {
  constructor(private ds: DataSource) {}

  // busca por nombre o celular. sin texto devuelve los ultimos
  async buscar(q: string): Promise<object[]> {
    const texto = `%${(q ?? '').trim()}%`;
    return await this.ds.query(
      `SELECT c.id, c.nombre, c.celular, c.usuario_id, u.correo,
              (SELECT COUNT(*) FROM reservas r WHERE r.cliente_id = c.id AND r.estado = 'atendida' AND r.eliminado = 0) AS atenciones
       FROM clientes c LEFT JOIN usuarios u ON u.id = c.usuario_id
       WHERE c.eliminado = 0 AND (c.nombre LIKE ? OR c.celular LIKE ?)
       ORDER BY c.id DESC LIMIT 50`,
      [texto, texto],
    );
  }

  async crear(dto: CreateClienteDto): Promise<object> {
    const [existe] = await this.ds.query('SELECT id FROM clientes WHERE celular = ? AND eliminado = 0', [dto.celular]);
    if (existe) throw new ConflictException('ya existe un cliente con ese celular');
    const resultado = await this.ds.query('INSERT INTO clientes (nombre, celular) VALUES (?, ?)', [dto.nombre.trim(), dto.celular]);
    return { id: resultado.insertId, nombre: dto.nombre.trim(), celular: dto.celular };
  }

  async actualizar(id: number, dto: UpdateClienteDto): Promise<object> {
    const campos: string[] = [];
    const valores: any[] = [];
    if (dto.nombre !== undefined) {
      campos.push('nombre = ?');
      valores.push(dto.nombre.trim());
    }
    if (dto.celular !== undefined) {
      campos.push('celular = ?');
      valores.push(dto.celular);
    }
    if (campos.length === 0) return { mensaje: 'nada que actualizar' };
    valores.push(id);
    const resultado = await this.ds.query(`UPDATE clientes SET ${campos.join(', ')} WHERE id = ? AND eliminado = 0`, valores);
    if (resultado.affectedRows === 0) throw new NotFoundException(`cliente ${id} no existe`);
    return { mensaje: 'cliente actualizado' };
  }

  // historial completo de un cliente (citas y pagos)
  async historial(id: number): Promise<object> {
    const [cliente] = await this.ds.query('SELECT id, nombre, celular, usuario_id FROM clientes WHERE id = ? AND eliminado = 0', [id]);
    if (!cliente) throw new NotFoundException(`cliente ${id} no existe`);
    const reservas = await this.ds.query(
      `SELECT r.id, r.fecha, LEFT(r.hora::text, 5) AS hora, r.estado, r.origen, r.precio, r.canje_id,
              s.nombre AS servicio, p.estado AS pago_estado, p.metodo AS pago_metodo
       FROM reservas r JOIN servicios s ON s.id = r.servicio_id
       LEFT JOIN pagos p ON p.reserva_id = r.id AND p.estado <> 'rechazado'
       WHERE r.cliente_id = ? AND r.eliminado = 0 ORDER BY r.fecha DESC, r.hora DESC`,
      [id],
    );
    return { cliente, reservas };
  }
}
