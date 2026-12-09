//req 13 tabla bitacora (log de accesos)
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('bitacora')
export class Bitacora {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ length: 120 })
  usuario: string;
  @Column({ length: 60, nullable: true })
  ip: string;
  @Column({ length: 40 })
  evento: string;
  @Column({ length: 40, nullable: true })
  navegador: string;
  @Column({ type: 'timestamp', insert: false, update: false })
  fecha: string;
}
