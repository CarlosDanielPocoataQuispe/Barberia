//req 3 comentarios: el dueño elige cuales se muestran (visible) y puede eliminar (logico)
import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateComentarioDto } from './dto/create-comentario.dto.js';

@Injectable()
export class ComentariosService {
  constructor(private ds: DataSource) {}

  async publicos(): Promise<object[]> {
    return await this.ds.query('SELECT id, autor, texto, fecha FROM comentarios WHERE visible = 1 AND eliminado = 0 ORDER BY fecha DESC, id DESC');
  }

  async todos(): Promise<object[]> {
    return await this.ds.query('SELECT id, autor, texto, fecha, visible FROM comentarios WHERE eliminado = 0 ORDER BY fecha DESC, id DESC');
  }

  // un cliente con cuenta comenta. queda oculto hasta que el dueño lo apruebe
  async crear(usuario: any, dto: CreateComentarioDto): Promise<object> {
    const autor = usuario.nombre.split(' ')[0];
    await this.ds.query('INSERT INTO comentarios (usuario_id, autor, texto, visible) VALUES (?, ?, ?, 0)', [usuario.id, autor, dto.texto.trim()]);
    return { mensaje: 'gracias, tu comentario sera revisado antes de mostrarse' };
  }

  async mostrar(id: number, visible: number): Promise<object> {
    const resultado = await this.ds.query('UPDATE comentarios SET visible = ? WHERE id = ? AND eliminado = 0', [visible ? 1 : 0, id]);
    if (resultado.affectedRows === 0) throw new NotFoundException(`comentario ${id} no existe`);
    return { mensaje: visible ? 'comentario visible' : 'comentario oculto' };
  }

  //req 3 eliminacion logica
  async remove(id: number): Promise<object> {
    const resultado = await this.ds.query('UPDATE comentarios SET eliminado = 1 WHERE id = ?', [id]);
    if (resultado.affectedRows === 0) throw new NotFoundException(`comentario ${id} no existe`);
    return { mensaje: 'comentario eliminado' };
  }
}
