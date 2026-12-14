export type TipoProducto = 'medicamentos' | 'insumos';

export interface Producto {
  id: number;
  nombre: string;
  tipo: TipoProducto;
  laboratorio: string;
  presentacion: string;
  concentracion: string;
  descripcion: string;
  precio: number;
  stock: number;
  vencimiento: string;
  visibleCatalogo: boolean;
  imagen?: string;
  activo?: boolean;
}

export const IMG_MEDICAMENTO =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><rect width='80' height='80' rx='12' fill='%23e6faf8'/><g transform='rotate(-35 40 40)'><rect x='24' y='16' width='32' height='48' rx='16' fill='%2300d4c8'/><path d='M24 40h32v8a16 16 0 0 1-32 0z' fill='%23ffffff'/><rect x='24' y='16' width='32' height='48' rx='16' fill='none' stroke='%23008981' stroke-width='2.5'/></g></svg>";

export const IMG_INSUMO =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><rect width='80' height='80' rx='12' fill='%23e6faf8'/><rect x='18' y='24' width='44' height='36' rx='6' fill='%23ffffff' stroke='%23008981' stroke-width='2.5'/><path d='M31 24v-5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v5' fill='none' stroke='%23008981' stroke-width='2.5'/><rect x='36' y='32' width='8' height='20' rx='2' fill='%2300d4c8'/><rect x='30' y='38' width='20' height='8' rx='2' fill='%2300d4c8'/></svg>";

export function obtenerImagenProducto(p: Producto): string {
  if (p.imagen && p.imagen.trim() !== '') {
    return p.imagen;
  }
  return p.tipo === 'medicamentos' ? IMG_MEDICAMENTO : IMG_INSUMO;
}