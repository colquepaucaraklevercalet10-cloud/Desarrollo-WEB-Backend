import {
  Injectable,
  NotFoundException,
  BadRequestException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido } from './entities/pedido.entity';
import { Producto } from '../productos/entities/producto.entity';
import { CreatePedidoDto } from './dto/create-pedido.dto';

@Injectable()
export class PedidosService implements OnModuleInit {
  constructor(
    @InjectRepository(Pedido)
    private pedidoRepo: Repository<Pedido>,
    @InjectRepository(Producto)
    private productoRepo: Repository<Producto>,
  ) {}

  async onModuleInit() {
    const total = await this.pedidoRepo.count();
    if (total === 0) {
      const iniciales = [
        {
          codigo: 'PED-1001',
          laboratorio: 'Laboratorios Bagó',
          fecha: '22/11/2026',
          estado: 'Pendiente',
          observacion: 'Reposición urgente por stock bajo',
          total: 600,
          items: [
            {
              productoId: 2,
              nombre: 'Amoxicilina 500 mg',
              cantidad: 60,
              costoUnitario: 10,
              subtotal: 600,
            },
          ],
        },
        {
          codigo: 'PED-1002',
          laboratorio: 'Laboratorios INTI',
          fecha: '19/11/2026',
          estado: 'Recibido',
          observacion: 'Entrega completa en almacén',
          total: 660,
          items: [
            {
              productoId: 1,
              nombre: 'Paracetamol 500 mg',
              cantidad: 100,
              costoUnitario: 3,
              subtotal: 300,
            },
            {
              productoId: 5,
              nombre: 'Alcohol Medicinal 70% 500 ml',
              cantidad: 30,
              costoUnitario: 12,
              subtotal: 360,
            },
          ],
        },
      ];
      await this.pedidoRepo.save(iniciales);
    }
  }

  private formatearPedido(p: Pedido) {
    return {
      ...p,
      total: Number(p.total),
      items: (p.items || []).map((it) => ({
        ...it,
        costoUnitario: Number(it.costoUnitario),
        subtotal: Number(it.subtotal),
      })),
    };
  }

  async findAll() {
    const lista = await this.pedidoRepo.find({
      order: { id: 'DESC' },
    });
    return lista.map((p) => this.formatearPedido(p));
  }

  async create(dto: CreatePedidoDto) {
    const totalActual = await this.pedidoRepo.count();
    const codigo = `PED-${1000 + totalActual + 1}`;
    const totalOrden = dto.items.reduce(
      (acc, it) => acc + Number(it.subtotal),
      0,
    );

    const ahora = new Date();
    const fecha = `${String(ahora.getDate()).padStart(2, '0')}/${String(ahora.getMonth() + 1).padStart(2, '0')}/${ahora.getFullYear()}`;

    const nuevo = this.pedidoRepo.create({
      codigo,
      laboratorio: dto.laboratorio,
      fecha,
      estado: 'Pendiente',
      observacion: dto.observacion?.trim() || 'Sin observaciones',
      total: totalOrden,
      items: dto.items.map((it) => ({
        productoId: it.productoId ?? null,
        nombre: it.nombre,
        cantidad: it.cantidad,
        costoUnitario: it.costoUnitario,
        subtotal: it.subtotal,
      })),
    });

    const guardado = await this.pedidoRepo.save(nuevo);
    return this.formatearPedido(guardado);
  }

  async recibir(id: number) {
    const pedido = await this.pedidoRepo.findOneBy({ id });
    if (!pedido) {
      throw new NotFoundException(`Pedido con ID ${id} no existe`);
    }
    if (pedido.estado !== 'Pendiente') {
      throw new BadRequestException('Solo se pueden recibir pedidos pendientes');
    }

    for (const item of pedido.items) {
      if (item.productoId) {
        const prod = await this.productoRepo.findOneBy({ id: item.productoId });
        if (prod) {
          prod.stock = prod.stock + item.cantidad;
          await this.productoRepo.save(prod);
        }
      }
    }

    pedido.estado = 'Recibido';
    const actualizado = await this.pedidoRepo.save(pedido);
    return this.formatearPedido(actualizado);
  }

  async cancelar(id: number) {
    const pedido = await this.pedidoRepo.findOneBy({ id });
    if (!pedido) {
      throw new NotFoundException(`Pedido con ID ${id} no existe`);
    }
    if (pedido.estado !== 'Pendiente') {
      throw new BadRequestException(
        'Solo se pueden cancelar pedidos pendientes',
      );
    }

    pedido.estado = 'Cancelado';
    const actualizado = await this.pedidoRepo.save(pedido);
    return this.formatearPedido(actualizado);
  }
}