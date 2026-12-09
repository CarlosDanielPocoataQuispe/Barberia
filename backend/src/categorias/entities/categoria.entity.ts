//req 3 tabla categorias (eliminacion logica con eliminado)
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ length: 80 })
  nombre: string;
  @Column({ length: 200, nullable: true })
  descripcion: string;
  @Column({ length: 200, nullable: true })
  imagen: string;
  @Column({ default: 0 })
  orden: number;
  @Column({ type: 'smallint', default: 1 })
  visible: number;
  @Column({ type: 'smallint', default: 0 })
  eliminado: number;
}
