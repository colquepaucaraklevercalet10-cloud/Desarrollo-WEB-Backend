import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Producto } from './entities/producto.entity';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';

@Injectable()
export class ProductosService implements OnModuleInit {
  constructor(
    @InjectRepository(Producto)
    private repositorio: Repository<Producto>,
  ) {}

  async onModuleInit() {
    const total = await this.repositorio.count();
    if (total === 0) {
      const iniciales = [
        {
          nombre: 'Paracetamol',
          tipo: 'medicamentos',
          laboratorio: 'Laboratorios INTI',
          presentacion: 'Tabletas',
          concentracion: '500 mg',
          descripcion:
            'Analgésico y antipirético indicado para el alivio de la fiebre y el dolor leve a moderado.',
          precio: 5,
          stock: 120,
          vencimiento: '2027-08-15',
          visibleCatalogo: true,
          imagen: '',
          activo: true,
        },
        {
          nombre: 'Amoxicilina',
          tipo: 'medicamentos',
          laboratorio: 'Laboratorios Bagó',
          presentacion: 'Cápsulas',
          concentracion: '500 mg',
          descripcion:
            'Antibiótico de amplio espectro para infecciones bacterianas bajo receta médica.',
          precio: 15,
          stock: 12,
          vencimiento: '2027-03-20',
          visibleCatalogo: true,
          imagen: '',
          activo: true,
        },
        {
          nombre: 'Ibuprofeno',
          tipo: 'medicamentos',
          laboratorio: 'Laboratorios Vita',
          presentacion: 'Tabletas',
          concentracion: '400 mg',
          descripcion:
            'Antiinflamatorio no esteroideo para dolores musculares, articulares y cefaleas.',
          precio: 8,
          stock: 80,
          vencimiento: '2028-01-10',
          visibleCatalogo: true,
          imagen: '',
          activo: true,
        },
        {
          nombre: 'Omeprazol',
          tipo: 'medicamentos',
          laboratorio: 'Laboratorios Cofar',
          presentacion: 'Cápsulas',
          concentracion: '20 mg',
          descripcion:
            'Inhibidor de la bomba de protones para aliviar la acidez gástrica y el reflujo.',
          precio: 12,
          stock: 0,
          vencimiento: '2027-11-05',
          visibleCatalogo: true,
          imagen: '',
          activo: true,
        },
        {
          nombre: 'Alcohol Medicinal 70%',
          tipo: 'insumos',
          laboratorio: 'Laboratorios INTI',
          presentacion: 'Frasco',
          concentracion: '500 ml',
          descripcion:
            'Antiséptico líquido de uso externo para desinfección de piel sana y superficies.',
          precio: 18,
          stock: 65,
          vencimiento: '2028-06-30',
          visibleCatalogo: true,
          imagen: '',
          activo: true,
        },
        {
          nombre: 'Gasa Estéril',
          tipo: 'insumos',
          laboratorio: '3M',
          presentacion: 'Sobre x10',
          concentracion: '10x10 cm',
          descripcion:
            'Compresa de algodón absorbente estéril para limpieza y curación de heridas.',
          precio: 9,
          stock: 40,
          vencimiento: '2029-01-01',
          visibleCatalogo: true,
          imagen: '',
          activo: true,
        },
        {
          nombre: 'Jeringa Descartable',
          tipo: 'insumos',
          laboratorio: 'B. Braun',
          presentacion: 'Unidad estéril',
          concentracion: '5 ml',
          descripcion:
            'Jeringa hipodérmica desechable de tres cuerpos con aguja de precisión.',
          precio: 2.5,
          stock: 10,
          vencimiento: '2028-09-12',
          visibleCatalogo: true,
          imagen: '',
          activo: true,
        },
      ];
      await this.repositorio.save(iniciales);
    }
  }

  private formatear(p: Producto): Producto {
    return {
      ...p,
      precio: Number(p.precio),
    };
  }

  async findAll(): Promise<Producto[]> {
    const lista = await this.repositorio.find({
      where: { activo: true },
      order: { id: 'DESC' },
    });
    return lista.map((p) => this.formatear(p));
  }

  async findCatalogo(): Promise<Producto[]> {
    const lista = await this.repositorio.find({
      where: { activo: true, visibleCatalogo: true },
      order: { id: 'ASC' },
    });
    return lista.map((p) => this.formatear(p));
  }

  async findOne(id: number): Promise<Producto> {
    const r = await this.repositorio.findOneBy({ id, activo: true });
    if (!r) {
      throw new NotFoundException(`Producto con ID ${id} no existe`);
    }
    return this.formatear(r);
  }

  async create(dto: CreateProductoDto): Promise<Producto> {
    const nuevo = this.repositorio.create({
      nombre: dto.nombre.trim(),
      tipo: dto.tipo,
      laboratorio: dto.laboratorio.trim(),
      presentacion: dto.presentacion.trim(),
      concentracion: dto.concentracion.trim(),
      descripcion:
        dto.descripcion?.trim() || 'Producto disponible en Farmacia Saavedra.',
      precio: dto.precio,
      stock: dto.stock,
      vencimiento: dto.vencimiento,
      visibleCatalogo:
        dto.visibleCatalogo !== undefined ? dto.visibleCatalogo : true,
      imagen: dto.imagen || '',
      activo: true,
    });
    const guardado = await this.repositorio.save(nuevo);
    return this.formatear(guardado);
  }

  async update(id: number, dto: UpdateProductoDto): Promise<Producto> {
    const r = await this.repositorio.findOneBy({ id, activo: true });
    if (!r) {
      throw new NotFoundException(`Producto con ID ${id} no existe`);
    }
    Object.assign(r, dto);
    const actualizado = await this.repositorio.save(r);
    return this.formatear(actualizado);
  }

  async ajustarStock(id: number, cantidad: number): Promise<Producto> {
    const r = await this.repositorio.findOneBy({ id, activo: true });
    if (!r) {
      throw new NotFoundException(`Producto con ID ${id} no existe`);
    }
    r.stock = Math.max(0, r.stock + cantidad);
    const actualizado = await this.repositorio.save(r);
    return this.formatear(actualizado);
  }

  async remove(id: number): Promise<object> {
    const r = await this.repositorio.findOneBy({ id, activo: true });
    if (!r) {
      throw new NotFoundException(`Producto con ID ${id} no existe`);
    }
    r.activo = false;
    await this.repositorio.save(r);
    return { mensaje: 'Producto eliminado lógicamente' };
  }
}