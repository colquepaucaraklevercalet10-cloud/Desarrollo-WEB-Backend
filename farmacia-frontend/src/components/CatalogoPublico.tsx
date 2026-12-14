import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  IMG_INSUMO,
  IMG_MEDICAMENTO,
  obtenerImagenProducto,
  type Producto,
  type TipoProducto
} from '../data/productos';
import { API_URL } from '../data/usuarios';
import './CatalogoPublico.css';

export default function CatalogoPublico() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categoria, setCategoria] = useState<TipoProducto>('medicamentos');
  const [busqueda, setBusqueda] = useState('');
  const [labFiltro, setLabFiltro] = useState('todos');
  const [stockFiltro, setStockFiltro] = useState('todos');

  useEffect(() => {
    const cargarCatalogo = async () => {
      try {
        const res = await axios.get(`${API_URL}/productos/catalogo`);
        setProductos(res.data);
      } catch {
        setProductos([]);
      }
    };
    cargarCatalogo();
  }, []);

  const cambiarCategoria = (nueva: TipoProducto) => {
    setCategoria(nueva);
    setLabFiltro('todos');
    setBusqueda('');
  };

  const productosVisibles = productos.filter((p) => p.tipo === categoria);

  const laboratoriosDisponibles = Array.from(
    new Set(productosVisibles.map((p) => p.laboratorio))
  );

  const productosFiltrados = productosVisibles.filter((p) => {
    const texto = busqueda.trim().toLowerCase();
    const coincideTexto =
      texto === '' ||
      p.nombre.toLowerCase().includes(texto) ||
      p.laboratorio.toLowerCase().includes(texto);

    const coincideLab = labFiltro === 'todos' || p.laboratorio === labFiltro;

    const coincideStock =
      stockFiltro === 'todos' ||
      (stockFiltro === 'disponible' && p.stock > 0) ||
      (stockFiltro === 'agotado' && p.stock === 0);

    return coincideTexto && coincideLab && coincideStock;
  });

  const obtenerEstadoStock = (stock: number) => {
    if (stock === 0) {
      return { texto: 'Agotado', clase: 'estado-agotado' };
    }
    if (stock <= 15) {
      return { texto: 'Pocas unidades', clase: 'estado-bajo' };
    }
    return { texto: 'En stock', clase: 'estado-disponible' };
  };

  return (
    <section id="catalogo" className="catalogo-seccion">
      <div className="catalogo-contenedor">
        <div className="catalogo-cabecera">
          <span className="catalogo-subtitulo">CONSULTA EN LÍNEA</span>
          <h2>Nuestro Catálogo</h2>
          <p>
            Elige una categoría y verifica la disponibilidad en tienda antes de visitarnos.
          </p>
        </div>

        <div className="catalogo-tabs">
          <button
            type="button"
            className={categoria === 'medicamentos' ? 'tab-btn activa' : 'tab-btn'}
            onClick={() => cambiarCategoria('medicamentos')}
          >
            Medicamentos
          </button>
          <button
            type="button"
            className={categoria === 'insumos' ? 'tab-btn activa' : 'tab-btn'}
            onClick={() => cambiarCategoria('insumos')}
          >
            Insumos Médicos
          </button>
        </div>

        <div className="catalogo-barra-filtros">
          <input
            type="text"
            className="catalogo-buscador"
            placeholder={
              categoria === 'medicamentos'
                ? 'Buscar medicamento o laboratorio...'
                : 'Buscar insumo o marca...'
            }
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />

          <select
            className="catalogo-select"
            value={labFiltro}
            onChange={(e) => setLabFiltro(e.target.value)}
          >
            <option value="todos">Todos los laboratorios / marcas</option>
            {laboratoriosDisponibles.map((lab) => (
              <option key={lab} value={lab}>
                {lab}
              </option>
            ))}
          </select>

          <select
            className="catalogo-select"
            value={stockFiltro}
            onChange={(e) => setStockFiltro(e.target.value)}
          >
            <option value="todos">Cualquier disponibilidad</option>
            <option value="disponible">Solo en stock</option>
            <option value="agotado">Agotados</option>
          </select>
        </div>

        <div className="catalogo-resultados-info">
          Mostrando {productosFiltrados.length}{' '}
          {productosFiltrados.length === 1 ? 'resultado' : 'resultados'} en{' '}
          <strong>
            {categoria === 'medicamentos' ? 'Medicamentos' : 'Insumos Médicos'}
          </strong>
        </div>

        {productosFiltrados.length === 0 ? (
          <div className="catalogo-vacio">
            No se encontraron productos con los filtros seleccionados.
          </div>
        ) : (
          <div className="catalogo-grid">
            {productosFiltrados.map((prod) => {
              const estado = obtenerEstadoStock(prod.stock);
              return (
                <article key={prod.id} className="producto-card">
                  <div className="card-top">
                    <span className="card-lab">{prod.laboratorio}</span>
                    <span className={`card-estado ${estado.clase}`}>
                      {estado.texto}
                    </span>
                  </div>

                  <div className="card-media-fila">
                    <div className="card-thumb-box">
                      <img
                        src={prod.imagen || obtenerImagenProducto(prod)}
                        alt={prod.nombre}
                        className="card-thumb"
                        onError={(e) => {
                          e.currentTarget.src =
                            prod.tipo === 'medicamentos'
                              ? IMG_MEDICAMENTO
                              : IMG_INSUMO;
                        }}
                      />
                    </div>
                    <div className="card-media-info">
                      <h3 className="card-titulo">
                        {prod.nombre} {prod.concentracion}
                      </h3>
                      <span className="card-presentacion">
                        {prod.presentacion}
                      </span>
                    </div>
                  </div>

                  <p className="card-descripcion">{prod.descripcion}</p>

                  <div className="card-pie">
                    <span className="card-precio">
                      Bs. {Number(prod.precio).toFixed(2)}
                    </span>
                    <span className="card-stock-texto">
                      {prod.stock > 0
                        ? `${prod.stock} disponibles`
                        : 'Sin existencias'}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}