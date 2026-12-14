import { useEffect, useState, type SyntheticEvent } from 'react';
import axios from 'axios';
import {
  type EstadoPedido,
  type ItemPedido,
  type PedidoLaboratorio
} from '../data/pedidos';
import { type Producto } from '../data/productos';
import { API_URL, obtenerMensajeError } from '../data/usuarios';
import './Pedidos.css';

const LABORATORIOS = [
  'Laboratorios INTI',
  'Laboratorios Bagó',
  'Laboratorios Vita',
  'Laboratorios Cofar',
  'Laboratorios Lafar',
  'Terbol',
  'Bayer',
  'Pfizer',
  '3M',
  'B. Braun'
];

export default function Pedidos() {
  const [pedidos, setPedidos] = useState<PedidoLaboratorio[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | EstadoPedido>(
    'Todos'
  );
  const [mostrarModal, setMostrarModal] = useState(false);

  const [laboratorio, setLaboratorio] = useState(LABORATORIOS[0]);
  const [observacion, setObservacion] = useState('');
  const [productoSelec, setProductoSelec] = useState('');
  const [nombreManual, setNombreManual] = useState('');
  const [cantidad, setCantidad] = useState(10);
  const [costoUnitario, setCostoUnitario] = useState('');
  const [itemsOrden, setItemsOrden] = useState<ItemPedido[]>([]);

  const cargarDatos = async () => {
    const [resPedidos, resProductos] = await Promise.all([
      axios.get(`${API_URL}/pedidos`),
      axios.get(`${API_URL}/productos`)
    ]);
    setPedidos(resPedidos.data);
    setProductos(resProductos.data);
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const abrirNuevo = () => {
    setLaboratorio(LABORATORIOS[0]);
    setObservacion('');
    setProductoSelec('');
    setNombreManual('');
    setCantidad(10);
    setCostoUnitario('');
    setItemsOrden([]);
    setMostrarModal(true);
  };

  const agregarItem = () => {
    const costo = Number(costoUnitario);
    if (cantidad <= 0 || costo <= 0) return;

    let nombreFinal = nombreManual.trim();
    let prodId: number | undefined = undefined;

    if (productoSelec && productoSelec !== 'otro') {
      const r = productos.find((p) => p.id === Number(productoSelec));
      if (!r) return;
      nombreFinal = `${r.nombre} ${r.concentracion}`;
      prodId = r.id;
    }

    if (!nombreFinal) return;

    const nuevoItem: ItemPedido = {
      productoId: prodId,
      nombre: nombreFinal,
      cantidad,
      costoUnitario: costo,
      subtotal: cantidad * costo
    };

    setItemsOrden([...itemsOrden, nuevoItem]);
    setProductoSelec('');
    setNombreManual('');
    setCantidad(10);
    setCostoUnitario('');
  };

  const quitarItem = (indice: number) => {
    setItemsOrden(itemsOrden.filter((_, i) => i !== indice));
  };

  const guardarPedido = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (itemsOrden.length === 0) return;

    try {
      await axios.post(`${API_URL}/pedidos`, {
        laboratorio,
        observacion: observacion.trim() || 'Sin observaciones',
        items: itemsOrden.map((it) => ({
          productoId: it.productoId || undefined,
          nombre: it.nombre,
          cantidad: it.cantidad,
          costoUnitario: it.costoUnitario,
          subtotal: it.subtotal
        }))
      });
      setMostrarModal(false);
      cargarDatos();
    } catch (err) {
      alert(obtenerMensajeError(err, 'No se pudo registrar el pedido.'));
    }
  };

  const marcarRecibido = async (pedido: PedidoLaboratorio) => {
    await axios.patch(`${API_URL}/pedidos/${pedido.id}/recibir`);
    cargarDatos();
  };

  const cancelarPedido = async (id: number) => {
    await axios.patch(`${API_URL}/pedidos/${id}/cancelar`);
    cargarDatos();
  };

  const filtrados = pedidos.filter(
    (p) => filtroEstado === 'Todos' || p.estado === filtroEstado
  );

  const totalPendientes = pedidos.filter((p) => p.estado === 'Pendiente').length;
  const totalRecibidos = pedidos.filter((p) => p.estado === 'Recibido').length;
  const inversionActiva = pedidos
    .filter((p) => p.estado !== 'Cancelado')
    .reduce((acc, p) => acc + Number(p.total), 0);

  const totalBorrador = itemsOrden.reduce((acc, it) => acc + it.subtotal, 0);

  return (
    <div className="pedidos-container">
      <div className="pedidos-header">
        <h2 className="titulo-seccion">Pedidos a Laboratorios</h2>
        <div className="pedidos-controles">
          <select
            className="pedidos-select"
            value={filtroEstado}
            onChange={(e) =>
              setFiltroEstado(e.target.value as 'Todos' | EstadoPedido)
            }
          >
            <option value="Todos">Todos los estados</option>
            <option value="Pendiente">Pendientes</option>
            <option value="Recibido">Recibidos</option>
            <option value="Cancelado">Cancelados</option>
          </select>

          <button className="btn-nuevo-pedido" onClick={abrirNuevo}>
            + Nuevo Pedido
          </button>
        </div>
      </div>

      <div className="pedidos-kpis">
        <div className="pedido-kpi">
          <span>Pedidos Pendientes</span>
          <strong>{totalPendientes}</strong>
        </div>
        <div className="pedido-kpi">
          <span>Pedidos Recibidos</span>
          <strong>{totalRecibidos}</strong>
        </div>
        <div className="pedido-kpi">
          <span>Inversión en Órdenes</span>
          <strong>Bs. {inversionActiva.toFixed(2)}</strong>
        </div>
      </div>

      <div className="pedidos-tabla-panel">
        {filtrados.length === 0 ? (
          <p className="pedidos-vacio">No hay pedidos para el filtro actual.</p>
        ) : (
          <table className="tabla-pedidos">
            <thead>
              <tr>
                <th>Código</th>
                <th>Fecha</th>
                <th>Laboratorio</th>
                <th>Productos Solicitados</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((ped) => (
                <tr key={ped.id}>
                  <td className="pedido-codigo">{ped.codigo}</td>
                  <td>{ped.fecha}</td>
                  <td>
                    <div className="pedido-lab">{ped.laboratorio}</div>
                    <div className="pedido-obs">{ped.observacion}</div>
                  </td>
                  <td>
                    <ul className="pedido-items-lista">
                      {ped.items.map((it, idx) => (
                        <li key={idx}>
                          {it.nombre} (x{it.cantidad}) — Bs.{' '}
                          {Number(it.subtotal).toFixed(2)}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="pedido-total">
                    Bs. {Number(ped.total).toFixed(2)}
                  </td>
                  <td>
                    <span
                      className={`pedido-badge badge-${ped.estado.toLowerCase()}`}
                    >
                      {ped.estado}
                    </span>
                  </td>
                  <td>
                    {ped.estado === 'Pendiente' ? (
                      <div className="pedido-acciones">
                        <button
                          type="button"
                          className="btn-recibir"
                          onClick={() => marcarRecibido(ped)}
                        >
                          Recibir
                        </button>
                        <button
                          type="button"
                          className="btn-anular"
                          onClick={() => cancelarPedido(ped.id)}
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <span className="pedido-sin-accion">Finalizado</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {mostrarModal && (
        <div className="ped-modal-fondo">
          <div className="ped-modal-caja">
            <h3>Generar Pedido a Laboratorio</h3>

            <form onSubmit={guardarPedido} className="ped-modal-form">
              <div className="ped-campo-doble">
                <div className="ped-campo">
                  <label>Laboratorio proveedor</label>
                  <select
                    value={laboratorio}
                    onChange={(e) => setLaboratorio(e.target.value)}
                  >
                    {LABORATORIOS.map((lab) => (
                      <option key={lab} value={lab}>
                        {lab}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ped-campo">
                  <label>Observación</label>
                  <input
                    type="text"
                    placeholder="Ej. Entrega para turno mañana"
                    value={observacion}
                    onChange={(e) => setObservacion(e.target.value)}
                  />
                </div>
              </div>

              <div className="ped-agregar-box">
                <div className="ped-campo">
                  <label>Producto</label>
                  <select
                    value={productoSelec}
                    onChange={(e) => setProductoSelec(e.target.value)}
                  >
                    <option value="">Seleccione del inventario...</option>
                    {productos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} {p.concentracion} (Stock: {p.stock})
                      </option>
                    ))}
                    <option value="otro">Otro producto (escribir nombre)</option>
                  </select>
                </div>

                {productoSelec === 'otro' && (
                  <div className="ped-campo">
                    <label>Nombre del nuevo producto</label>
                    <input
                      type="text"
                      placeholder="Ej. Vitamina C 1g"
                      value={nombreManual}
                      onChange={(e) => setNombreManual(e.target.value)}
                    />
                  </div>
                )}

                <div className="ped-fila-num">
                  <div className="ped-campo">
                    <label>Cantidad</label>
                    <input
                      type="number"
                      min="1"
                      value={cantidad}
                      onChange={(e) => setCantidad(Number(e.target.value))}
                    />
                  </div>

                  <div className="ped-campo">
                    <label>Costo unit. (Bs.)</label>
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      placeholder="0.00"
                      value={costoUnitario}
                      onChange={(e) => setCostoUnitario(e.target.value)}
                    />
                  </div>

                  <button
                    type="button"
                    className="btn-sumar-item"
                    onClick={agregarItem}
                  >
                    + Agregar
                  </button>
                </div>
              </div>

              <div className="ped-borrador">
                {itemsOrden.length === 0 ? (
                  <p className="ped-borrador-vacio">
                    Agrega al menos un producto a la orden.
                  </p>
                ) : (
                  <table className="ped-tabla-mini">
                    <thead>
                      <tr>
                        <th>Producto</th>
                        <th>Cant.</th>
                        <th>Subtotal</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {itemsOrden.map((it, idx) => (
                        <tr key={idx}>
                          <td>{it.nombre}</td>
                          <td>{it.cantidad}</td>
                          <td>Bs. {it.subtotal.toFixed(2)}</td>
                          <td>
                            <button
                              type="button"
                              className="btn-quitar-mini"
                              onClick={() => quitarItem(idx)}
                            >
                              Quitar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="ped-total-bar">
                <span>Total estimado de la orden</span>
                <strong>Bs. {totalBorrador.toFixed(2)}</strong>
              </div>

              <div className="ped-modal-acciones">
                <button
                  type="button"
                  className="btn-ped-cancelar"
                  onClick={() => setMostrarModal(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-ped-guardar"
                  disabled={itemsOrden.length === 0}
                >
                  Registrar Pedido
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}