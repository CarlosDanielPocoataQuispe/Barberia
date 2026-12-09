//req 3 crud de categorias con eliminacion logica
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from './entities/categoria.entity.js';
import { CreateCategoriaDto } from './dto/create-categoria.dto.js';
import { UpdateCategoriaDto } from './dto/update-categoria.dto.js';

@Injectable()
export class CategoriasService {
  constructor(@InjectRepository(Categoria) private repositorio: Repository<Categoria>) {}

  // publico: solo las visibles
  async publicas(): Promise<Categoria[]> {
    return await this.repositorio.find({ where: { eliminado: 0, visible: 1 }, order: { orden: 'ASC' } });
  }

  // dueño: todas las no eliminadas
  async todas(): Promise<Categoria[]> {
    return await this.repositorio.find({ where: { eliminado: 0 }, order: { orden: 'ASC' } });
  }

  async create(dto: CreateCategoriaDto): Promise<Categoria> {
    return await this.repositorio.save(dto);
  }

  async update(id: number, dto: UpdateCategoriaDto): Promise<Categoria> {
    const categoria = await this.repositorio.findOneBy({ id, eliminado: 0 });
    if (!categoria) throw new NotFoundException(`categoria ${id} no existe`);
    Object.assign(categoria, dto);
    return await this.repositorio.save(categoria);
  }

  //req 3 eliminacion logica
  async remove(id: number): Promise<object> {
    const resultado = await this.repositorio.update({ id }, { eliminado: 1 });
    if (resultado.affected === 0) throw new NotFoundException(`categoria ${id} no existe`);
    return { mensaje: 'categoria eliminada' };
  }
}
