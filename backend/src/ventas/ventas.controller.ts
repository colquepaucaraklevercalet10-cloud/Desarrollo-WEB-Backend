import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { VentasService } from './ventas.service';
import { CreateVentaDto } from './dto/create-venta.dto';

@Controller('ventas')
export class VentasController {
  constructor(private readonly ventasService: VentasService) {}

  @Get()
  findAll(@Query('usuarioId') usuarioId?: string) {
    return this.ventasService.findAll(usuarioId ? +usuarioId : undefined);
  }

  @Get('estadisticas')
  obtenerEstadisticas(
    @Query('filtro') filtro?: string,
    @Query('fecha') fecha?: string,
  ) {
    return this.ventasService.obtenerEstadisticas(filtro || 'mes', fecha);
  }

  @Post()
  create(@Body() createVentaDto: CreateVentaDto) {
    return this.ventasService.create(createVentaDto);
  }
}