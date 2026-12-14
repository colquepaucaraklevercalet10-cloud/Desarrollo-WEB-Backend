import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('accesos')
export class Acceso {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  usuario: string;

  @Column({ length: 60 })
  ip: string;

  @Column({ length: 20 })
  evento: string;

  @Column({ length: 100 })
  browser: string;

  @Column({ length: 20 })
  fecha: string;

  @Column({ length: 20 })
  hora: string;
}