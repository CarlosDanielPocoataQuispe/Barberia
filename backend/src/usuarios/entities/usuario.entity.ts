//req 10 tabla usuarios (la contrasena se guarda encriptada: req 9)
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ length: 100 })
  nombre: string;
  @Column({ length: 20 })
  celular: string;
  @Column({ length: 120, unique: true })
  correo: string;
  @Column({ length: 100 })
  contrasena: string;
  @Column({ length: 20 })
  rol: string;
  @Column({ type: 'smallint', default: 1 })
  activo: number;
}
