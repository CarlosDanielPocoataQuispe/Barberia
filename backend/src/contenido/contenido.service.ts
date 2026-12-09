//req 3 lee y edita los textos del sitio (todo sale de la base de datos)
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contenido } from './entities/contenido.entity.js';

@Injectable()
export class ContenidoService {
  constructor(@InjectRepository(Contenido) private repositorio: Repository<Contenido>) {}

  // publico: objeto { clave: valor }
  async obtener(): Promise<Record<string, string>> {
    const filas = await this.repositorio.find();
    const resultado: Record<string, string> = {};
    for (const fila of filas) resultado[fila.clave] = fila.valor ?? '';
    return resultado;
  }

  // dueño: filas completas para armar el formulario de edicion
  async editable(): Promise<Contenido[]> {
    return await this.repositorio.find({ order: { orden: 'ASC' } });
  }

  // dueño: guarda varios valores a la vez { clave: valor }
  async guardar(valores: Record<string, string>): Promise<object> {
    for (const [clave, valor] of Object.entries(valores)) {
      const fila = await this.repositorio.findOneBy({ clave });
      if (!fila) throw new BadRequestException(`la clave ${clave} no existe`);
      fila.valor = String(valor ?? '').trim();
      await this.repositorio.save(fila);
    }
    return { mensaje: 'contenido guardado' };
  }
}
