//req 3 textos e imagenes del sitio que edita el dueño
import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('contenido')
export class Contenido {
  @PrimaryColumn({ length: 60 })
  clave: string;
  @Column({ type: 'text', nullable: true })
  valor: string;
  @Column({ length: 40 })
  grupo: string;
  @Column({ length: 100 })
  etiqueta: string;
  @Column({ length: 20 })
  tipo: string;
  @Column()
  orden: number;
}
