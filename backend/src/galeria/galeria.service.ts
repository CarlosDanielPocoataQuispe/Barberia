//req 3 crud de galeria con eliminacion logica
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Foto } from './entities/foto.entity.js';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { UpdateFotoDto } from './dto/update-foto.dto.js';

@Injectable()
export class GaleriaService {
  constructor(@InjectRepository(Foto) private repositorio: Repository<Foto>) {}

  async publicas(): Promise<Foto[]> {
    return await this.repositorio.find({ where: { eliminado: 0, visible: 1 }, order: { orden: 'ASC', id: 'ASC' } });
  }

  async todas(): Promise<Foto[]> {
    return await this.repositorio.find({ where: { eliminado: 0 }, order: { orden: 'ASC', id: 'ASC' } });
  }

  async create(dto: CreateFotoDto): Promise<Foto> {
    return await this.repositorio.save(dto);
  }

  async update(id: number, dto: UpdateFotoDto): Promise<Foto> {
    const foto = await this.repositorio.findOneBy({ id, eliminado: 0 });
    if (!foto) throw new NotFoundException(`foto ${id} no existe`);
    Object.assign(foto, dto);
    return await this.repositorio.save(foto);
  }

  //req 3 eliminacion logica
  async remove(id: number): Promise<object> {
    const resultado = await this.repositorio.update({ id }, { eliminado: 1 });
    if (resultado.affected === 0) throw new NotFoundException(`foto ${id} no existe`);
    return { mensaje: 'foto eliminada' };
  }
}
