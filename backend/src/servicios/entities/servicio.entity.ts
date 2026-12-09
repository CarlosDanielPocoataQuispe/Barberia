//req 3 tabla servicios (cortes y barba), eliminacion logica con eliminado
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('servicios')
export class Servicio {
  @PrimaryGeneratedColumn()
  id: number;
  @Column()
  categoria_id: number;
  @Column({ length: 100 })
  nombre: string;
  @Column({ length: 200, nullable: true })
  descripcion: string;
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio: number;
  @Column({ default: 30 })
  duracion_min: number;
  @Column({ length: 200, nullable: true })
  imagen: string;
  @Column({ default: 0 })
  orden: number;
  @Column({ type: 'smallint', default: 0 })
  destacado: number;
  @Column({ type: 'smallint', default: 1 })
  visible: number;
  @Column({ type: 'smallint', default: 0 })
  eliminado: number;
}
