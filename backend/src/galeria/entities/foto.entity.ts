//req 3 tabla galeria (fotos reales), eliminacion logica con eliminado
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('galeria')
export class Foto {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ length: 100 })
  titulo: string;
  @Column({ length: 200 })
  imagen: string;
  @Column({ default: 0 })
  orden: number;
  @Column({ type: 'smallint', default: 1 })
  visible: number;
  @Column({ type: 'smallint', default: 0 })
  eliminado: number;
}
