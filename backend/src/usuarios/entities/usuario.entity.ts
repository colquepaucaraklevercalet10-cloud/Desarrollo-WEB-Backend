import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nombre: string;

  @Column({ length: 50, unique: true })
  usuario: string;

  @Column({ length: 100, unique: true })
  correo: string;

  @Column({ length: 255 })
  password: string;

  @Column({ length: 20, default: 'empleado' })
  tipoPersona: string;

  @Column({ length: 20, default: '' })
  telefono: string;

  @Column({ length: 60, default: 'Mañana (08:00 - 16:00)' })
  turno: string;

  @Column({ default: true })
  activo: boolean;

  @Column({ default: 0 })
  intentosFallidos: number;

  @Column({ type: 'datetime', nullable: true })
  bloqueadoHasta: Date | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  codigoRecuperacion: string | null;
}