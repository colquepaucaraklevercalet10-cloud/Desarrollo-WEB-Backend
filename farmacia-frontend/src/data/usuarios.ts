export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export type TipoPersona = 'admin' | 'empleado';

export interface UsuarioCuenta {
  id: number;
  nombre: string;
  usuario: string;
  correo: string;
  tipoPersona: TipoPersona;
  telefono: string;
  turno: string;
  activo: boolean;
}

export function guardarSesion(user: UsuarioCuenta): void {
  localStorage.setItem('tipoPersona', user.tipoPersona);
  localStorage.setItem('usuarioActual', JSON.stringify(user));
}

export function cerrarSesion(): void {
  localStorage.removeItem('tipoPersona');
  localStorage.removeItem('usuarioActual');
}

export function obtenerUsuarioActual(): UsuarioCuenta | null {
  const aux = localStorage.getItem('usuarioActual');
  if (!aux) {
    return null;
  }
  return JSON.parse(aux);
}

export function obtenerMensajeError(err: any, defecto: string): string {
  const msg = err?.response?.data?.message;
  if (Array.isArray(msg)) {
    return msg[0] || defecto;
  }
  if (typeof msg === 'string') {
    return msg;
  }
  return defecto;
}