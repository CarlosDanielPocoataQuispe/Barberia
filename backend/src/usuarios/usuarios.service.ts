//req 10 administrar usuarios (activar, desactivar, contrasena temporal, cuentas del personal)
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import bcrypt from 'bcryptjs';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { fuerzaPassword } from '../comun/utilidades.js';

@Injectable()
export class UsuariosService {
  constructor(private ds: DataSource) {}

  async listar(): Promise<object[]> {
    return await this.ds.query('SELECT id, nombre, celular, correo, rol, activo, creado_en FROM usuarios ORDER BY id');
  }

  async cambiarEstado(id: number, activo: number): Promise<object> {
    const resultado = await this.ds.query('UPDATE usuarios SET activo = ? WHERE id = ?', [activo ? 1 : 0, id]);
    if (resultado.affectedRows === 0) throw new NotFoundException(`usuario ${id} no existe`);
    return { mensaje: 'estado actualizado' };
  }

  // sirve para usuarios que no tienen internet o olvidaron su contrasena: se da una temporal
  async restablecer(id: number): Promise<object> {
    const temporal = 'Tmp' + Math.floor(1000 + Math.random() * 9000) + '#x';
    const hash = await bcrypt.hash(temporal, 10);
    const resultado = await this.ds.query('UPDATE usuarios SET contrasena = ? WHERE id = ?', [hash, id]);
    if (resultado.affectedRows === 0) throw new NotFoundException(`usuario ${id} no existe`);
    return { contrasena_temporal: temporal, mensaje: 'entrega esta contrasena al usuario y pidele que la cambie' };
  }

  async crear(dto: CreateUsuarioDto): Promise<object> {
    if (fuerzaPassword(dto.contrasena).nivel === 'debil') throw new BadRequestException('la contrasena es debil');
    const correo = dto.correo.trim().toLowerCase();
    const [existe] = await this.ds.query('SELECT id FROM usuarios WHERE correo = ?', [correo]);
    if (existe) throw new BadRequestException('ya existe una cuenta con ese correo');
    const hash = await bcrypt.hash(dto.contrasena, 10);
    await this.ds.query('INSERT INTO usuarios (nombre, celular, correo, contrasena, rol) VALUES (?, ?, ?, ?, ?)', [
      dto.nombre,
      dto.celular,
      correo,
      hash,
      dto.rol,
    ]);
    return { mensaje: 'usuario creado' };
  }
}
