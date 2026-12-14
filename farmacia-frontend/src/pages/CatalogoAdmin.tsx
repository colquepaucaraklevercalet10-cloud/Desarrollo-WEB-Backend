import { useEffect, useState, type ChangeEvent, type SyntheticEvent } from 'react';
import axios from 'axios';
import {
  IMG_INSUMO,
  IMG_MEDICAMENTO,
  obtenerImagenProducto,
  type Producto,
  type TipoProducto
} from '../data/productos';
import { API_URL, obtenerMensajeError } from '../data/usuarios';
import './CatalogoAdmin.css';

export default function CatalogoAdmin() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [filtroTipo, setFiltroTipo] = useState<'todos' | TipoProducto>('todos');
  const [busqueda, setBusqueda] = useState('');

  const [editando, setEditando] = useState<Producto | null>(null);
  const [descripcion, setDescripcion] = useState('');
  const [tipo, setTipo] = useState<TipoProducto>('medicamentos');
  const [visibleCatalogo, setVisibleCatalogo] = useState(true);
  const [imagen, setImagen] = useState('');

  const cargarProductos = async () => {
    const res = await axios.get(`${API_URL}/productos`);
    setProductos(res.data);
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const alternarVisibilidad = async (p: Producto) => {
    await axios.patch(`${API_URL}/productos/${p.id}`, {
      visibleCatalogo: !p.visibleCatalogo
    });
    cargarProductos();
  };

  const abrirEditor = (p: Producto) => {
    setEditando(p);
    setDescripcion(p.descripcion);
    setTipo(p.tipo);
    setVisibleCatalogo(p.visibleCatalogo);
    setImagen(p.imagen || '');
  };

  const manejarArchivo = (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    if (archivo.size > 500 * 1024) {
      alert('La imagen debe pesar menos de 500 KB.');
      return;
    }

    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result === 'string') {
        setImagen(lector.result);
      }
    };
    lector.readAsDataURL(archivo);
  };

  const guardarCambios = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editando) return;

    try {
      await axios.patch(`${API_URL}/productos/${editando.id}`, {
        descripcion,
        tipo,
        visibleCatalogo,
        imagen
      });
      setEditando(null);
      cargarProductos();
    } catch (err) {
      alert(obtenerMensajeError(err, 'No se pudieron guardar los cambios.'));
    }
  };

  const filtrados = productos.filter((p) => {
    const coincideTipo = filtroTipo === 'todos' || p.tipo === filtroTipo;
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      p.nombre.toLowerCase().includes(texto) ||
      p.laboratorio.toLowerCase().includes(texto);
    return coincideTipo && coincideTexto;
  });

  const vistaPrevia =
    imagen.trim() !== ''
      ? imagen
      : tipo === 'medicamentos'
        ? IMG_MEDICAMENTO
        : IMG_INSUMO;

  return (
    <div className="cat-admin-container">
      <div className="cat-admin-header">
        <h2 className="titulo-seccion">Control de Catálogo Público</h2>
        <div className="cat-admin-controles">
          <input
            type="text"
            className="cat-admin-busqueda"
            placeholder="Buscar producto..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <select
            className="cat-admin-select"
            value={filtroTipo}
            onChange={(e) =>
              setFiltroTipo(e.target.value as 'todos' | TipoProducto)
            }
          >
            <option value="todos">Todos</option>
            <option value="medicamentos">Medicamentos</option>
            <option value="insumos">Insumos Médicos</option>
          </select>
        </div>
      </div>

      <div className="cat-admin-tabla-panel">
        <table className="cat-admin-tabla">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Descripción Pública</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="cat-prod-celda">
                    <img
                      src={obtenerImagenProducto(p)}
                      alt={p.nombre}
                      className="cat-admin-thumb"
                    />
                    <div>
                      <div className="cat-prod-nombre">
                        {p.nombre} {p.concentracion}
                      </div>
                      <div className="cat-prod-lab">{p.laboratorio}</div>
                    </div>
                  </div>
                </td>
                <td>
                  {p.tipo === 'medicamentos' ? 'Medicamento' : 'Insumo Médico'}
                </td>
                <td className="cat-desc-celda">{p.descripcion}</td>
                <td>
                  <button
                    type="button"
                    className={
                      p.visibleCatalogo ? 'cat-btn-visible' : 'cat-btn-oculto'
                    }
                    onClick={() => alternarVisibilidad(p)}
                  >
                    {p.visibleCatalogo ? 'Visible' : 'Oculto'}
                  </button>
                </td>
                <td>
                  <button
                    type="button"
                    className="cat-btn-editar"
                    onClick={() => abrirEditor(p)}
                  >
                    Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editando && (
        <div className="cat-modal-fondo">
          <div className="cat-modal-caja">
            <h3>
              Editar en Catálogo: {editando.nombre} {editando.concentracion}
            </h3>
            <form onSubmit={guardarCambios} className="cat-modal-form">
              <div className="cat-img-editor">
                <img
                  src={vistaPrevia}
                  alt={editando.nombre}
                  className="cat-img-preview"
                />
                <div className="cat-img-controles">
                  <label className="cat-file-label">
                    Subir imagen pequeña
                    <input
                      type="file"
                      accept="image/*"
                      onChange={manejarArchivo}
                    />
                  </label>
                  <input
                    type="text"
                    className="cat-url-input"
                    placeholder="O pega URL / ruta (ej. /productos/paracetamol.jpg)"
                    value={imagen.startsWith('data:') ? '' : imagen}
                    onChange={(e) => setImagen(e.target.value)}
                  />
                  {imagen && (
                    <button
                      type="button"
                      className="cat-btn-quitar-img"
                      onClick={() => setImagen('')}
                    >
                      Usar imagen por defecto
                    </button>
                  )}
                </div>
              </div>

              <div className="cat-campo">
                <label>Sección del catálogo:</label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as TipoProducto)}
                >
                  <option value="medicamentos">Medicamentos</option>
                  <option value="insumos">Insumos Médicos</option>
                </select>
              </div>

              <div className="cat-campo">
                <label>Descripción visible para clientes:</label>
                <textarea
                  rows={3}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  required
                />
              </div>

              <label className="cat-check">
                <input
                  type="checkbox"
                  checked={visibleCatalogo}
                  onChange={(e) => setVisibleCatalogo(e.target.checked)}
                />
                Habilitar en la página principal
              </label>

              <div className="cat-modal-acciones">
                <button
                  type="button"
                  className="cat-btn-cancelar"
                  onClick={() => setEditando(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="cat-btn-guardar">
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}