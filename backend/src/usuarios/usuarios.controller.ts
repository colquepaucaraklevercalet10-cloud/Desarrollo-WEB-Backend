import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { LoginDto } from './dto/login.dto';
import {
  SolicitarRecuperacionDto,
  RestablecerPasswordDto,
} from './dto/recuperar.dto';
import { CambiarPasswordDto } from './dto/cambiar-password.dto';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get('captcha')
  obtenerCaptcha() {
    return this.usuariosService.generarCaptcha();
  }

  @Get()
  findAll() {
    return this.usuariosService.findAll();
  }

  @Post()
  create(@Body() createUsuarioDto: CreateUsuarioDto) {
    return this.usuariosService.create(createUsuarioDto);
  }

  @Post('login')
  login(@Body() loginDto: LoginDto, @Req() req: Request) {
    const ip = req.ip || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || '';
    return this.usuariosService.login(loginDto, ip, userAgent);
  }

  @Post('logout')
  logout(@Body('usuario') usuario: string, @Req() req: Request) {
    const ip = req.ip || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || '';
    return this.usuariosService.logout(usuario, ip, userAgent);
  }

  @Post('solicitar-recuperacion')
  solicitarRecuperacion(@Body() dto: SolicitarRecuperacionDto) {
    return this.usuariosService.solicitarRecuperacion(dto.correo);
  }

  @Post('restablecer-password')
  restablecerPassword(@Body() dto: RestablecerPasswordDto) {
    return this.usuariosService.restablecerPassword(
      dto.correo,
      dto.codigo,
      dto.nuevaPassword,
    );
  }

  @Patch(':id/password')
  cambiarPassword(
    @Param('id') id: string,
    @Body() dto: CambiarPasswordDto,
  ) {
    return this.usuariosService.cambiarPassword(
      +id,
      dto.passActual,
      dto.passNueva,
    );
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUsuarioDto: UpdateUsuarioDto) {
    return this.usuariosService.update(+id, updateUsuarioDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usuariosService.remove(+id);
  }
}