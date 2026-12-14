import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Acceso } from './entities/acceso.entity';

@Injectable()
export class AccesosService {
  constructor(
    @InjectRepository(Acceso)
    private repositorio: Repository<Acceso>,
  ) {}

  private detectarNavegador(userAgent: string): string {
    const aux = userAgent.toLowerCase();
    if (aux.includes('edg')) return 'Edge';
    if (aux.includes('chrome')) return 'Chrome';
    if (aux.includes('firefox')) return 'Firefox';
    if (aux.includes('safari')) return 'Safari';
    return 'Otro navegador';
  }

  async registrar(
    usuario: string,
    ip: string,
    evento: string,
    userAgent: string,
  ): Promise<Acceso> {
    const ahora = new Date();
    const fecha = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;
    const hora = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}:${String(ahora.getSeconds()).padStart(2, '0')}`;
    const browser = this.detectarNavegador(userAgent || '');

    const nuevo = this.repositorio.create({
      usuario,
      ip: ip || '127.0.0.1',
      evento,
      browser,
      fecha,
      hora,
    });

    return await this.repositorio.save(nuevo);
  }

  async findAll(): Promise<Acceso[]> {
    return await this.repositorio.find({
      order: { id: 'DESC' },
    });
  }
}