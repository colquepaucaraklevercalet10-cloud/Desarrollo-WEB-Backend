import {
  Injectable,
  OnModuleInit,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Usuario } from './entities/usuario.entity';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { LoginDto } from './dto/login.dto';
import { AccesosService } from '../accesos/accesos.service';

@Injectable()
export class UsuariosService implements OnModuleInit {
  private captchas = new Map<string, number>();

  constructor(
    @InjectRepository(Usuario)
    private repositorio: Repository<Usuario>,
    private accesosService: AccesosService,
  ) {}

  async onModuleInit() {
    const total = await this.repositorio.count();
    if (total === 0) {
      const iniciales = [
        {
          nombre: 'Administrador General',
          usuario: 'admin',
          correo: 'admin@farmaciasaavedra.com',
          password: bcrypt.hashSync('Admin123!', 10),
          tipoPersona: 'admin',
          telefono: '70000001',
          turno: 'Mañana (08:00 - 16:00)',
          activo: true,
        },
        {
          nombre: 'Ana López',
          usuario: 'alopez',
          correo: 'alopez@farmaciasaavedra.com',
          password: bcrypt.hashSync('Empleado123!', 10),
          tipoPersona: 'empleado',
          telefono: '71234567',
          turno: 'Mañana (08:00 - 16:00)',
          activo: true,
        },
        {
          nombre: 'Carlos Pérez',
          usuario: 'cperez',
          correo: 'cperez@farmaciasaavedra.com',
          password: bcrypt.hashSync('Empleado123!', 10),
          tipoPersona: 'empleado',
          telefono: '76543210',
          turno: 'Tarde (14:00 - 22:00)',
          activo: true,
        },
      ];
      await this.repositorio.save(iniciales);
    }
  }

  private limpiarDatos(u: Usuario) {
    const { password, codigoRecuperacion, ...seguro } = u;
    return seguro;
  }

  evaluarPassword(pass: string): string {
    const largo = pass.length >= 8;
    const mayuscula = /[A-Z]/.test(pass);
    const numero = /[0-9]/.test(pass);
    const simbolo = /[^A-Za-z0-9]/.test(pass);

    const puntaje =
      Number(largo) + Number(mayuscula) + Number(numero) + Number(simbolo);

    if (!largo || puntaje <= 2) return 'debil';
    if (puntaje === 3) return 'intermedio';
    return 'fuerte';
  }

  generarCaptcha() {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    const id = `${Date.now()}${Math.floor(Math.random() * 100)}`;
    this.captchas.set(id, a + b);
    return {
      id,
      pregunta: `${a} + ${b} = ?`,
    };
  }

  private validarCaptcha(id: string, respuesta: number) {
    const esperado = this.captchas.get(id);
    this.captchas.delete(id);
    if (esperado === undefined || esperado !== Number(respuesta)) {
      throw new BadRequestException(
        'El resultado del CAPTCHA es incorrecto o ya expiró.',
      );
    }
  }

  async findAll() {
    const lista = await this.repositorio.find({ order: { id: 'ASC' } });
    return lista.map((u) => this.limpiarDatos(u));
  }

  async create(dto: CreateUsuarioDto) {
    const clavePlana = dto.password || 'Empleado123!';
    const nivel = this.evaluarPassword(clavePlana);
    if (nivel === 'debil') {
      throw new BadRequestException(
        'La contraseña es débil. Debe ser de nivel intermedio o fuerte.',
      );
    }

    const correoFinal =
      dto.correo || `${dto.usuario.trim().toLowerCase()}@farmaciasaavedra.com`;

    const existeUsuario = await this.repositorio.findOneBy({
      usuario: dto.usuario.trim(),
    });
    if (existeUsuario) {
      throw new BadRequestException('Ese nombre de usuario ya existe.');
    }

    const existeCorreo = await this.repositorio.findOneBy({
      correo: correoFinal.trim(),
    });
    if (existeCorreo) {
      throw new BadRequestException('Ese correo ya está registrado.');
    }

    const nuevo = this.repositorio.create({
      nombre: dto.nombre.trim(),
      usuario: dto.usuario.trim(),
      correo: correoFinal.trim(),
      password: bcrypt.hashSync(clavePlana, 10),
      tipoPersona: dto.tipoPersona || 'empleado',
      telefono: dto.telefono || '',
      turno: dto.turno || 'Mañana (08:00 - 16:00)',
      activo: dto.activo !== undefined ? dto.activo : true,
    });

    const guardado = await this.repositorio.save(nuevo);
    return this.limpiarDatos(guardado);
  }

  async update(id: number, dto: UpdateUsuarioDto) {
    const r = await this.repositorio.findOneBy({ id });
    if (!r) {
      throw new NotFoundException(`Usuario con ID ${id} no existe`);
    }

    if (dto.usuario && dto.usuario.trim() !== r.usuario) {
      const aux = await this.repositorio.findOneBy({
        usuario: dto.usuario.trim(),
      });
      if (aux) {
        throw new BadRequestException('Ese nombre de usuario ya está en uso.');
      }
      r.usuario = dto.usuario.trim();
    }

    if (dto.correo && dto.correo.trim() !== r.correo) {
      const aux = await this.repositorio.findOneBy({
        correo: dto.correo.trim(),
      });
      if (aux) {
        throw new BadRequestException('Ese correo ya está en uso.');
      }
      r.correo = dto.correo.trim();
    }

    if (dto.nombre !== undefined) r.nombre = dto.nombre.trim();
    if (dto.telefono !== undefined) r.telefono = dto.telefono;
    if (dto.turno !== undefined) r.turno = dto.turno;
    if (dto.tipoPersona !== undefined) r.tipoPersona = dto.tipoPersona;
    if (dto.activo !== undefined) r.activo = dto.activo;

    const actualizado = await this.repositorio.save(r);
    return this.limpiarDatos(actualizado);
  }

  async remove(id: number) {
    const r = await this.repositorio.findOneBy({ id });
    if (!r) {
      throw new NotFoundException(`Usuario con ID ${id} no existe`);
    }
    r.activo = false;
    await this.repositorio.save(r);
    return { mensaje: 'Usuario dado de baja lógicamente' };
  }

  async login(dto: LoginDto, ip: string, userAgent: string) {
    this.validarCaptcha(dto.captchaId, dto.captchaRespuesta);

    const r = await this.repositorio.findOneBy({
      usuario: dto.usuario.trim(),
    });
    if (!r) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos.');
    }

    if (!r.activo) {
      throw new UnauthorizedException('Esta cuenta está inactiva.');
    }

    if (r.bloqueadoHasta && new Date() < new Date(r.bloqueadoHasta)) {
      const segundos = Math.ceil(
        (new Date(r.bloqueadoHasta).getTime() - Date.now()) / 1000,
      );
      throw new UnauthorizedException(
        `Cuenta bloqueada por 3 intentos fallidos. Espera ${segundos} segundos.`,
      );
    }

    const sw = bcrypt.compareSync(dto.password, r.password);
    if (!sw) {
      r.intentosFallidos = r.intentosFallidos + 1;
      if (r.intentosFallidos >= 3) {
        r.bloqueadoHasta = new Date(Date.now() + 60 * 1000);
        await this.repositorio.save(r);
        throw new UnauthorizedException(
          'Superaste los 3 intentos. Cuenta bloqueada durante 60 segundos.',
        );
      }
      await this.repositorio.save(r);
      const restantes = 3 - r.intentosFallidos;
      throw new UnauthorizedException(
        `Contraseña incorrecta. Te quedan ${restantes} intento(s).`,
      );
    }

    r.intentosFallidos = 0;
    r.bloqueadoHasta = null;
    await this.repositorio.save(r);

    await this.accesosService.registrar(r.usuario, ip, 'ingreso', userAgent);

    return this.limpiarDatos(r);
  }

  async logout(usuario: string, ip: string, userAgent: string) {
    if (usuario) {
      await this.accesosService.registrar(usuario, ip, 'salida', userAgent);
    }
    return { mensaje: 'Salida registrada correctamente' };
  }

  async solicitarRecuperacion(correo: string) {
    const r = await this.repositorio.findOneBy({
      correo: correo.trim(),
      activo: true,
    });
    if (!r) {
      throw new NotFoundException(
        'No se encontró una cuenta activa con ese correo.',
      );
    }

    const codigo = String(Math.floor(100000 + Math.random() * 900000));
    r.codigoRecuperacion = codigo;
    await this.repositorio.save(r);

    return {
      mensaje: 'Código de verificación generado.',
      codigo,
    };
  }

  async restablecerPassword(
    correo: string,
    codigo: string,
    nuevaPassword: string,
  ) {
    const r = await this.repositorio.findOneBy({ correo: correo.trim() });
    if (!r || !r.codigoRecuperacion || r.codigoRecuperacion !== codigo.trim()) {
      throw new BadRequestException('El código de verificación es incorrecto.');
    }

    const nivel = this.evaluarPassword(nuevaPassword);
    if (nivel === 'debil') {
      throw new BadRequestException(
        'La nueva contraseña es débil. Debe ser de nivel intermedio o fuerte.',
      );
    }

    r.password = bcrypt.hashSync(nuevaPassword, 10);
    r.codigoRecuperacion = null;
    r.intentosFallidos = 0;
    r.bloqueadoHasta = null;
    await this.repositorio.save(r);

    return { mensaje: 'Contraseña restablecida correctamente.' };
  }

  async cambiarPassword(id: number, passActual: string, passNueva: string) {
    const r = await this.repositorio.findOneBy({ id });
    if (!r) {
      throw new NotFoundException(`Usuario con ID ${id} no existe`);
    }

    const sw = bcrypt.compareSync(passActual, r.password);
    if (!sw) {
      throw new BadRequestException('La contraseña actual es incorrecta.');
    }

    const nivel = this.evaluarPassword(passNueva);
    if (nivel === 'debil') {
      throw new BadRequestException(
        'La nueva contraseña es débil. Debe ser de nivel intermedio o fuerte.',
      );
    }

    r.password = bcrypt.hashSync(passNueva, 10);
    await this.repositorio.save(r);

    return { mensaje: 'Contraseña actualizada con éxito.' };
  }
}