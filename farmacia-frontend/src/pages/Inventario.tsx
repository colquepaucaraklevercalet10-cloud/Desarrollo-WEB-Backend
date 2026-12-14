import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { type Producto, type TipoProducto } from '../data/productos';
import { API_URL, obtenerMensajeError } from '../data/usuarios';
import './Inventario.css';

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

const PRESENTACIONES = [
  'Tabletas',
  'Cápsulas',
  'Jarabe',
  'Suspensión',
  'Inyectable',
  'Crema / Pomada',
  'Gotas',
  'Frasco',
  'Sobre x10',
  'Unidad estéril'
];

export default function Inventario() {
  const tipoPersona = localStorage.getItem('tipoPersona') || 'empleado';
  const esAdmin = tipoPersona === 'admin';

  const [productos, setProductos] = useState<Producto[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [mostrarModal, setMostrarModal] = useState(false);

  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState<TipoProducto>('medicamentos');
  const [laboratorio, setLaboratorio] = useState(LABORATORIOS[0]);
  const [presentacion, setPresentacion] = useState(PRESENTACIONES[0]);
  const [concentracion, setConcentracion] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [vencimiento, setVencimiento] = useState('');
  const [imagen, setImagen] = useState('');

  const cargarInventario = async () => {
    const res = await axios.get(`${API_URL}/productos`);
    setProductos(res.data);
  };

  useEffect(() => {
    cargarInventario();
  }, []);

  const modificarStock = async (id: number, cantidad: number) => {
    await axios.patch(`${API_URL}/productos/${id}/stock`, { cantidad });
    cargarInventario();
  };

  const eliminarProducto = async (p: Producto) => {
    const ok = window.confirm(
      `¿Dar de baja "${p.nombre} ${p.concentracion}" del inventario?`
    );
    if (!ok) return;

    await axios.delete(`${API_URL}/productos/${p.id}`);
    cargarInventario();
  };

  const registrarProducto = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/productos`, {
        nombre,
        tipo,
        laboratorio,
        presentacion,
        concentracion,
        descripcion: 'Producto disponible en Farmacia Saavedra.',
        precio: Number(precio),
        stock: Number(stock),
        vencimiento,
        visibleCatalogo: true,
        imagen: imagen.trim() || undefined
      });

      setNombre('');
      setTipo('medicamentos');
      setLaboratorio(LABORATORIOS[0]);
      setPresentacion(PRESENTACIONES[0]);
      setConcentracion('');
      setPrecio('');
      setStock('');
      setVencimiento('');
      setImagen('');
      setMostrarModal(false);
      cargarInventario();
    } catch (err) {
      alert(obtenerMensajeError(err, 'No se pudo registrar el producto.'));
    }
  };

  const productosFiltrados = productos.filter(
    (p) =>
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.laboratorio.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="inventario-container">
      <div className="inventario-header">
        <h2 className="titulo-seccion">
          {esAdmin ? 'Control de Inventario' : 'Consulta de Inventario'}
        </h2>

        <div className="inventario-controles">
          <input
            type="text"
            className="input-busqueda"
            placeholder="Buscar producto o laboratorio..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          {esAdmin && (
            <button
              className="btn-nuevo"
              onClick={() => setMostrarModal(true)}
            >
              + Agregar Producto
            </button>
          )}
        </div>
      </div>

      <div className="tabla-panel">
        <table className="tabla-inventario">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Tipo</th>
              <th>Laboratorio</th>
              <th>Presentación</th>
              <th>Precio</th>
              <th>Vencimiento</th>
              <th>Stock</th>
              {esAdmin && <th>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {productosFiltrados.map((p) => (
              <tr key={p.id}>
                <td className="texto-destacado">
                  {p.nombre} {p.concentracion}
                </td>
                <td className="tipo-celda">
                  {p.tipo === 'medicamentos' ? 'Medicamento' : 'Insumo'}
                </td>
                <td>{p.laboratorio}</td>
                <td>{p.presentacion}</td>
                <td>Bs. {Number(p.precio).toFixed(2)}</td>
                <td>{p.vencimiento}</td>
                <td>
                  <span className={p.stock < 50 ? 'stock-bajo' : 'stock-ok'}>
                    {p.stock} u.
                  </span>
                </td>
                {esAdmin && (
                  <td>
                    <div className="inv-acciones-fila">
                      <div className="acciones-stock">
                        <button
                          className="btn-menos"
                          onClick={() => modificarStock(p.id, -1)}
                        >
                          -
                        </button>
                        <button
                          className="btn-mas"
                          onClick={() => modificarStock(p.id, 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="btn-eliminar-prod"
                        onClick={() => eliminarProducto(p)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {esAdmin && mostrarModal && (
        <div className="modal-fondo">
          <div className="modal-caja">
            <h3>Registrar Nuevo Producto</h3>
            <form onSubmit={registrarProducto} className="modal-form">
              <div className="campo-doble">
                <div className="campo-grupo">
                  <label>Nombre:</label>
                  <input
                    type="text"
                    placeholder="Ej. Omeprazol"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                  />
                </div>

                <div className="campo-grupo">
                  <label>Tipo:</label>
                  <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value as TipoProducto)}
                  >
                    <option value="medicamentos">Medicamento</option>
                    <option value="insumos">Insumo Médico</option>
                  </select>
                </div>
              </div>

              <div className="campo-doble">
                <div className="campo-grupo">
                  <label>Laboratorio / Marca:</label>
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

                <div className="campo-grupo">
                  <label>Presentación:</label>
                  <select
                    value={presentacion}
                    onChange={(e) => setPresentacion(e.target.value)}
                  >
                    {PRESENTACIONES.map((pres) => (
                      <option key={pres} value={pres}>
                        {pres}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="campo-doble">
                <div className="campo-grupo">
                  <label>Concentración / Medida:</label>
                  <input
                    type="text"
                    placeholder="Ej. 20 mg o 500 ml"
                    value={concentracion}
                    onChange={(e) => setConcentracion(e.target.value)}
                    required
                  />
                </div>

                <div className="campo-grupo">
                  <label>Fecha de vencimiento:</label>
                  <input
                    type="date"
                    value={vencimiento}
                    onChange={(e) => setVencimiento(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="campo-doble">
                <div className="campo-grupo">
                  <label>Precio unitario (Bs.):</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    placeholder="0.00"
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value)}
                    required
                  />
                </div>

                <div className="campo-grupo">
                  <label>Stock inicial:</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Cantidad"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="campo-grupo">
                <label>Ruta o URL de Imagen (Opcional):</label>
                <input
                  type="text"
                  placeholder="Ej. /productos/paracetamol.jpg"
                  value={imagen}
                  onChange={(e) => setImagen(e.target.value)}
                />
              </div>

              <div className="modal-acciones">
                <button
                  type="button"
                  className="btn-cancelar"
                  onClick={() => setMostrarModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-guardar">
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}