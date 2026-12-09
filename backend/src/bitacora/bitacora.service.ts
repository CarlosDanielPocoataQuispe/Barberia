//req 13 guarda y lista el log de acceso: usuario, ip, evento, navegador, fecha y hora
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Bitacora } from './entities/bitacora.entity.js';

@Injectable()
export class BitacoraService {
  constructor(
    @InjectRepository(Bitacora) private repositorio: Repository<Bitacora>,
    private ds: DataSource,
  ) {}

  // evento: ingreso, salida, intento fallido, bloqueo, recuperacion
  async registrar(usuario: string, evento: string, peticion?: any) {
    const agente: string = peticion?.headers?.['user-agent'] ?? '';
    await this.repositorio.save({
      usuario,
      evento,
      ip: peticion?.ip ?? null,
      navegador: this.navegador(agente),
    });
  }

  private navegador(agente: string): string {
    if (/Edg\//.test(agente)) return 'Edge';
    if (/OPR\//.test(agente)) return 'Opera';
    if (/Chrome\//.test(agente)) return 'Chrome';
    if (/Firefox\//.test(agente)) return 'Firefox';
    if (/Safari\//.test(agente)) return 'Safari';
    if (/PostmanRuntime/.test(agente)) return 'Postman';
    return 'Otro';
  }

  async listar(): Promise<Bitacora[]> {
    return await this.ds.query('SELECT id, usuario, ip, evento, navegador, fecha FROM bitacora ORDER BY id DESC LIMIT 300');
  }
}
