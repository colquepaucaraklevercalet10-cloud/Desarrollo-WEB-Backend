import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('productos')
export class Producto {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nombre: string;

  @Column({ length: 30, default: 'medicamentos' })
  tipo: string;

  @Column({ length: 100 })
  laboratorio: string;

  @Column({ length: 60 })
  presentacion: string;

  @Column({ length: 60 })
  concentracion: string;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio: number;

  @Column({ default: 0 })
  stock: number;

  @Column({ length: 20 })
  vencimiento: string;

  @Column({ default: true })
  visibleCatalogo: boolean;

  @Column({ nullable: true })
  imagen?: string;

  @Column({ default: true })
  activo: boolean;
}