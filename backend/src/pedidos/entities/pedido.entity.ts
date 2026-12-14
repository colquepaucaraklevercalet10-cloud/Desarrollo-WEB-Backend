import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { DetallePedido } from './detalle-pedido.entity';

@Entity('pedidos')
export class Pedido {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 30 })
  codigo: string;

  @Column({ length: 100 })
  laboratorio: string;

  @Column({ length: 30 })
  fecha: string;

  @Column({ length: 20, default: 'Pendiente' })
  estado: string;

  @Column({ length: 255, default: 'Sin observaciones' })
  observacion: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @OneToMany(() => DetallePedido, (detalle) => detalle.pedido, {
    cascade: true,
    eager: true,
  })
  items: DetallePedido[];
}