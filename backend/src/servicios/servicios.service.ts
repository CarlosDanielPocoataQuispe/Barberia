//req 3 crud de servicios con eliminacion logica
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Servicio } from './entities/servicio.entity.js';
import { CreateServicioDto } from './dto/create-servicio.dto.js';
import { UpdateServicioDto } from './dto/update-servicio.dto.js';

@Injectable()
export class ServiciosService {
  constructor(
    @InjectRepository(Servicio) private repositorio: Repository<Servicio>,
    private ds: DataSource,
  ) {}

  // publico: servicios visibles con el nombre de su categoria
  async publicos(): Promise<object[]> {
    return await this.ds.query(
      `SELECT s.*, c.nombre AS categoria FROM servicios s
       JOIN categorias c ON c.id = s.categoria_id
       WHERE s.eliminado = 0 AND s.visible = 1 AND c.eliminado = 0 AND c.visible = 1
       ORDER BY c.orden, s.orden, s.id`,
    );
  }

  // dueño: todos (incluso ocultos)
  async todos(): Promise<object[]> {
    return await this.ds.query(
      `SELECT s.*, c.nombre AS categoria FROM servicios s
       JOIN categorias c ON c.id = s.categoria_id
       WHERE s.eliminado = 0 ORDER BY c.orden, s.orden, s.id`,
    );
  }

  async findOne(id: number): Promise<Servicio> {
    const servicio = await this.repositorio.findOneBy({ id, eliminado: 0 });
    if (!servicio) throw new NotFoundException(`servicio ${id} no existe`);
    return servicio;
  }

  async create(dto: CreateServicioDto): Promise<Servicio> {
    return await this.repositorio.save(dto);
  }

  async update(id: number, dto: UpdateServicioDto): Promise<Servicio> {
    const servicio = await this.findOne(id);
    Object.assign(servicio, dto);
    return await this.repositorio.save(servicio);
  }

  //req 3 eliminacion logica
  async remove(id: number): Promise<object> {
    const resultado = await this.repositorio.update({ id }, { eliminado: 1 });
    if (resultado.affected === 0) throw new NotFoundException(`servicio ${id} no existe`);
    return { mensaje: 'servicio eliminado' };
  }
}
