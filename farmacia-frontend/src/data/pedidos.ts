export type EstadoPedido = 'Pendiente' | 'Recibido' | 'Cancelado';

export interface ItemPedido {
  productoId?: number | null;
  nombre: string;
  cantidad: number;
  costoUnitario: number;
  subtotal: number;
}

export interface PedidoLaboratorio {
  id: number;
  codigo: string;
  laboratorio: string;
  fecha: string;
  estado: EstadoPedido;
  observacion: string;
  items: ItemPedido[];
  total: number;
}