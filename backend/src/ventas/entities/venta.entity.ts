import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { DetalleVenta } from './detalle-venta.entity';

@Entity('ventas')
export class Venta {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 30 })
  fecha: string;

  @Column({ length: 20 })
  fechaIso: string;

  @Column({ default: 0 })
  usuarioId: number;

  @Column({ length: 100 })
  vendedor: string;

  @Column({ length: 40, default: 'Mañana' })
  turno: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @OneToMany(() => DetalleVenta, (detalle) => detalle.venta, {
    cascade: true,
    eager: true,
  })
  items: DetalleVenta[];
}