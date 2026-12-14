import { Controller, Get } from '@nestjs/common';
import { AccesosService } from './accesos.service';
import { Acceso } from './entities/acceso.entity';

@Controller('accesos')
export class AccesosController {
  constructor(private readonly accesosService: AccesosService) {}

  @Get()
  findAll(): Promise<Acceso[]> {
    return this.accesosService.findAll();
  }
}