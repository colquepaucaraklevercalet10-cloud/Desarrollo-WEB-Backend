import {
  Injectable,
  BadRequestException,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Venta } from './entities/venta.entity';
import { Producto } from '../productos/entities/producto.entity';
import { CreateVentaDto } from './dto/create-venta.dto';

@Injectable()
export class VentasService implements OnModuleInit {
  constructor(
    @InjectRepository(Venta)
    private ventaRepo: Repository<Venta>,
    @InjectRepository(Producto)
    private productoRepo: Repository<Producto>,
  ) {}

  private obtenerFechaIso(fecha: Date): string {
    const y = fecha.getFullYear();
    const m = String(fecha.getMonth() + 1).padStart(2, '0');
    const d = String(fecha.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private obtenerFechaTexto(fecha: Date): string {
    const d = String(fecha.getDate()).padStart(2, '0');
    const m = String(fecha.getMonth() + 1).padStart(2, '0');
    const y = fecha.getFullYear();
    const h = String(fecha.getHours()).padStart(2, '0');
    const min = String(fecha.getMinutes()).padStart(2, '0');
    return `${d}/${m}/${y} ${h}:${min}`;
  }

  async onModuleInit() {
    const total = await this.ventaRepo.count();
    if (total === 0) {
      const hoy = new Date();
      const ayer = new Date(Date.now() - 86400000);
      const iniciales = [
        {
          fecha: this.obtenerFechaTexto(hoy),
          fechaIso: this.obtenerFechaIso(hoy),
          usuarioId: 2,
          vendedor: 'Ana López',
          turno: 'Mañana',
          total: 18,
          items: [
            {
              productoId: 1,
              nombre: 'Paracetamol 500 mg',
              cantidad: 2,
              precio: 5,
              subtotal: 10,
            },
            {
              productoId: 3,
              nombre: 'Ibuprofeno 400 mg',
              cantidad: 1,
              precio: 8,
              subtotal: 8,
            },
          ],
        },
        {
          fecha: this.obtenerFechaTexto(hoy),
          fechaIso: this.obtenerFechaIso(hoy),
          usuarioId: 3,
          vendedor: 'Carlos Pérez',
          turno: 'Tarde',
          total: 15,
          items: [
            {
              productoId: 2,
              nombre: 'Amoxicilina 500 mg',
              cantidad: 1,
              precio: 15,
              subtotal: 15,
            },
          ],
        },
        {
          fecha: this.obtenerFechaTexto(ayer),
          fechaIso: this.obtenerFechaIso(ayer),
          usuarioId: 2,
          vendedor: 'Ana López',
          turno: 'Mañana',
          total: 36,
          items: [
            {
              productoId: 5,
              nombre: 'Alcohol Medicinal 70% 500 ml',
              cantidad: 2,
              precio: 18,
              subtotal: 36,
            },
          ],
        },
      ];
      await this.ventaRepo.save(iniciales);
    }
  }

  private formatearVenta(v: Venta) {
    return {
      ...v,
      total: Number(v.total),
      items: (v.items || []).map((it) => ({
        ...it,
        precio: Number(it.precio),
        subtotal: Number(it.subtotal),
      })),
    };
  }

  async findAll(usuarioId?: number) {
    const where = usuarioId ? { usuarioId } : {};
    const lista = await this.ventaRepo.find({
      where,
      order: { id: 'DESC' },
    });
    return lista.map((v) => this.formatearVenta(v));
  }

  async create(dto: CreateVentaDto) {
    let totalVenta = 0;

    for (const item of dto.items) {
      const prod = await this.productoRepo.findOneBy({
        id: item.productoId,
        activo: true,
      });
      if (!prod) {
        throw new NotFoundException(
          `El producto ${item.nombre} no existe en el inventario`,
        );
      }
      if (prod.stock < item.cantidad) {
        throw new BadRequestException(
          `Stock insuficiente para ${prod.nombre}. Disponible: ${prod.stock}`,
        );
      }
      totalVenta += Number(item.subtotal);
    }

    for (const item of dto.items) {
      const prod = await this.productoRepo.findOneBy({ id: item.productoId });
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.cantidad);
        await this.productoRepo.save(prod);
      }
    }

    const ahora = new Date();
    const nueva = this.ventaRepo.create({
      fecha: this.obtenerFechaTexto(ahora),
      fechaIso: this.obtenerFechaIso(ahora),
      usuarioId: dto.usuarioId || 0,
      vendedor: dto.vendedor,
      turno: dto.turno || 'Mañana',
      total: totalVenta,
      items: dto.items,
    });

    const guardada = await this.ventaRepo.save(nueva);
    return this.formatearVenta(guardada);
  }

  async obtenerEstadisticas(filtro: string, fecha?: string) {
    const todas = await this.ventaRepo.find();
    const hoy = new Date();
    const hoyIso = this.obtenerFechaIso(hoy);
    const ayerIso = this.obtenerFechaIso(new Date(Date.now() - 86400000));
    const hace7Dias = new Date(Date.now() - 7 * 86400000);
    const mesActual = hoyIso.slice(0, 7);

    const filtradas = todas.filter((v) => {
      if (filtro === 'hoy') return v.fechaIso === hoyIso;
      if (filtro === 'ayer') return v.fechaIso === ayerIso;
      if (filtro === 'semana') return new Date(v.fechaIso) >= hace7Dias;
      if (filtro === 'mes') return v.fechaIso.startsWith(mesActual);
      if (filtro === 'fecha' && fecha) return v.fechaIso === fecha;
      return true;
    });

    const mapa = new Map<
      string,
      { empleado: string; turno: string; ventas: number; monto: number }
    >();

    for (const v of filtradas) {
      const actual = mapa.get(v.vendedor);
      if (actual) {
        actual.ventas += 1;
        actual.monto += Number(v.total);
      } else {
        mapa.set(v.vendedor, {
          empleado: v.vendedor,
          turno: v.turno,
          ventas: 1,
          monto: Number(v.total),
        });
      }
    }

    return Array.from(mapa.values());
  }
}