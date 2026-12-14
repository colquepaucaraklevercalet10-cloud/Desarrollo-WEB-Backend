import { useEffect, useState, type SyntheticEvent } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import { type Producto } from '../data/productos';
import {
  API_URL,
  obtenerMensajeError,
  obtenerUsuarioActual
} from '../data/usuarios';
import './Ventas.css';

interface ItemCarrito {
  id: number;
  nombre: string;
  cantidad: number;
  precio: number;
  subtotal: number;
}

interface StatVendedor {
  empleado: string;
  turno: string;
  ventas: number;
  monto: number;
}

const ETIQUETAS_FILTRO: Record<string, string> = {
  hoy: 'Hoy',
  ayer: 'Ayer',
  semana: 'Esta Semana',
  mes: 'Este Mes',
  fecha: 'Fecha Específica'
};

const COLORES_PASTEL = [
  '#00d4c8',
  '#0284c7',
  '#f59e0b',
  '#10b981',
  '#8b5cf6',
  '#ef4444'
];

export default function Ventas() {
  const tipoPersona = localStorage.getItem('tipoPersona') || 'empleado';
  const usuarioActual = obtenerUsuarioActual();

  const [inventario, setInventario] = useState<Producto[]>([]);
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [productoIdSelec, setProductoIdSelec] = useState('');
  const [cantidad, setCantidad] = useState(1);

  const [filtroTiempo, setFiltroTiempo] = useState('mes');
  const [fechaEspecifica, setFechaEspecifica] = useState('');
  const [estadisticas, setEstadisticas] = useState<StatVendedor[]>([]);
  const [tipoGrafico, setTipoGrafico] = useState<'barras' | 'pastel'>('barras');
  const [mostrarPreviewPdf, setMostrarPreviewPdf] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState('');

  const cargarInventario = async () => {
    const res = await axios.get(`${API_URL}/productos`);
    setInventario(res.data);
  };

  const cargarEstadisticas = async () => {
    const res = await axios.get(`${API_URL}/ventas/estadisticas`, {
      params: {
        filtro: filtroTiempo,
        fecha: fechaEspecifica
      }
    });
    setEstadisticas(res.data);
  };

  useEffect(() => {
    if (tipoPersona === 'empleado') {
      cargarInventario();
    } else {
      cargarEstadisticas();
    }
  }, [tipoPersona, filtroTiempo, fechaEspecifica]);

  const maxVentas = Math.max(1, ...estadisticas.map((e) => e.ventas));
  const totalVentasReporte = estadisticas.reduce((acc, s) => acc + s.ventas, 0);
  const totalMontoReporte = estadisticas.reduce((acc, s) => acc + s.monto, 0);

  let acumuladoPastel = 0;
  const segmentosPastel = estadisticas.map((stat, index) => {
    const porcentaje =
      totalVentasReporte > 0 ? (stat.ventas / totalVentasReporte) * 100 : 0;
    const inicio = acumuladoPastel;
    acumuladoPastel += porcentaje;
    const color = COLORES_PASTEL[index % COLORES_PASTEL.length];
    return `${color} ${inicio.toFixed(2)}% ${acumuladoPastel.toFixed(2)}%`;
  });

  const fondoPastel =
    segmentosPastel.length > 0
      ? `conic-gradient(${segmentosPastel.join(', ')})`
      : '#e2e8f0';

  const agregarAlCarrito = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const prod = inventario.find((p) => p.id === Number(productoIdSelec));
    if (!prod || cantidad <= 0) return;

    const yaEnCarrito = carrito
      .filter((item) => item.id === prod.id)
      .reduce((acc, item) => acc + item.cantidad, 0);

    if (yaEnCarrito + cantidad > prod.stock) {
      alert(
        `Stock insuficiente. Solo quedan ${prod.stock - yaEnCarrito} unidades disponibles.`
      );
      return;
    }

    const nombreCompleto = `${prod.nombre} ${prod.concentracion}`;
    const subtotal = Number(prod.precio) * cantidad;
    setCarrito([
      ...carrito,
      {
        id: prod.id,
        nombre: nombreCompleto,
        cantidad,
        precio: Number(prod.precio),
        subtotal
      }
    ]);
    setProductoIdSelec('');
    setCantidad(1);
  };

  const totalVenta = carrito.reduce((acc, item) => acc + item.subtotal, 0);

  const procesarVenta = async () => {
    if (carrito.length === 0) return;

    const turnoTexto = usuarioActual?.turno
      ? usuarioActual.turno.split(' ')[0]
      : 'Mañana';

    try {
      await axios.post(`${API_URL}/ventas`, {
        usuarioId: usuarioActual?.id || 0,
        vendedor: usuarioActual?.nombre || 'Empleado en turno',
        turno: turnoTexto,
        items: carrito.map((item) => ({
          productoId: item.id,
          nombre: item.nombre,
          cantidad: item.cantidad,
          precio: item.precio,
          subtotal: item.subtotal
        }))
      });

      alert('Venta registrada exitosamente.');
      setCarrito([]);
      cargarInventario();
    } catch (err) {
      alert(obtenerMensajeError(err, 'No se pudo procesar la venta.'));
    }
  };

  const construirDocumentoPDF = () => {
    const doc = new jsPDF();
    const ahora = new Date();
    const fechaEmision = `${ahora.toLocaleDateString()} ${ahora.toLocaleTimeString(
      [],
      { hour: '2-digit', minute: '2-digit' }
    )}`;
    const periodo =
      filtroTiempo === 'fecha' && fechaEspecifica
        ? `Fecha: ${fechaEspecifica}`
        : ETIQUETAS_FILTRO[filtroTiempo] || filtroTiempo;

    const mejor =
      estadisticas.length > 0
        ? estadisticas.reduce((a, b) => (b.ventas > a.ventas ? b : a))
        : { empleado: 'Sin datos', turno: '-', ventas: 0, monto: 0 };

    doc.setFillColor(0, 212, 200);
    doc.rect(0, 0, 210, 28, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.text('FARMACIA SAAVEDRA', 14, 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Reporte de Rendimiento de Vendedores', 14, 21);
    doc.text(`Emitido: ${fechaEmision}`, 140, 21);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(10);
    doc.text('Sucursal: Plaza Triangular, Av. Saavedra', 14, 38);
    doc.text(`Periodo consultado: ${periodo}`, 14, 44);

    doc.setFillColor(244, 250, 250);
    doc.setDrawColor(181, 237, 233);
    doc.roundedRect(14, 51, 182, 22, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('TOTAL VENTAS', 20, 59);
    doc.text('MONTO RECAUDADO', 76, 59);
    doc.text('MAYOR RENDIMIENTO', 138, 59);

    doc.setTextColor(0, 137, 129);
    doc.setFontSize(12);
    doc.text(`${totalVentasReporte} ops.`, 20, 67);
    doc.text(`Bs. ${totalMontoReporte.toFixed(2)}`, 76, 67);
    doc.text(mejor.empleado, 138, 67);

    let y = 86;
    doc.setFillColor(230, 250, 248);
    doc.rect(14, y - 6, 182, 9, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text('#', 18, y);
    doc.text('Vendedor', 28, y);
    doc.text('Turno', 86, y);
    doc.text('Ventas', 118, y);
    doc.text('Recaudado (Bs.)', 142, y);
    doc.text('Partic.', 178, y);

    y += 9;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);

    estadisticas.forEach((stat, idx) => {
      const porcentaje =
        totalVentasReporte > 0
          ? ((stat.ventas / totalVentasReporte) * 100).toFixed(1)
          : '0';

      doc.setTextColor(30, 41, 59);
      doc.text(String(idx + 1), 18, y);
      doc.text(stat.empleado, 28, y);
      doc.text(stat.turno, 86, y);
      doc.text(String(stat.ventas), 118, y);
      doc.text(`Bs. ${stat.monto.toFixed(2)}`, 142, y);
      doc.text(`${porcentaje}%`, 178, y);

      doc.setDrawColor(223, 236, 235);
      doc.line(14, y + 3, 196, y + 3);
      y += 10;
    });

    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.text('TOTAL GENERAL', 28, y);
    doc.text(String(totalVentasReporte), 118, y);
    doc.text(`Bs. ${totalMontoReporte.toFixed(2)}`, 142, y);
    doc.text('100%', 178, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Documento generado desde el panel administrativo de Farmacia Saavedra.',
      14,
      284
    );

    return doc;
  };

  const abrirVistaPreviaPdf = () => {
    const doc = construirDocumentoPDF();
    const url = String(doc.output('bloburl'));
    setPdfPreviewUrl(url);
    setMostrarPreviewPdf(true);
  };

  const cerrarVistaPreviaPdf = () => {
    if (pdfPreviewUrl) {
      URL.revokeObjectURL(pdfPreviewUrl);
    }
    setPdfPreviewUrl('');
    setMostrarPreviewPdf(false);
  };

  const descargarReportePDF = () => {
    const doc = construirDocumentoPDF();
    const ahora = new Date();
    const nombreArchivo = `reporte-vendedores-${ahora
      .toISOString()
      .slice(0, 10)}.pdf`;
    doc.save(nombreArchivo);
    cerrarVistaPreviaPdf();
  };

  if (tipoPersona === 'empleado') {
    return (
      <div className="ventas-container">
        <h2 className="titulo-seccion">Procesar Nueva Venta</h2>

        <div className="pos-layout">
          <div className="pos-panel">
            <h3>Agregar Producto</h3>
            <form onSubmit={agregarAlCarrito} className="pos-form">
              <label>Producto:</label>
              <select
                value={productoIdSelec}
                onChange={(e) => setProductoIdSelec(e.target.value)}
                required
              >
                <option value="" disabled>
                  Seleccione un producto...
                </option>
                {inventario
                  .filter((p) => p.stock > 0)
                  .map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {prod.nombre} {prod.concentracion} - Bs. {prod.precio}{' '}
                      (Stock: {prod.stock})
                    </option>
                  ))}
              </select>

              <label>Cantidad:</label>
              <input
                type="number"
                min="1"
                value={cantidad}
                onChange={(e) => setCantidad(Number(e.target.value))}
                required
              />

              <button type="submit" className="btn-agregar">
                Agregar a la lista
              </button>
            </form>
          </div>

          <div className="pos-panel">
            <h3>Detalle de la Venta</h3>
            <div className="carrito-lista">
              {carrito.length === 0 ? (
                <p className="texto-vacio">No hay productos seleccionados.</p>
              ) : (
                <table className="tabla-carrito">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Cant.</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {carrito.map((item, index) => (
                      <tr key={index}>
                        <td>{item.nombre}</td>
                        <td>{item.cantidad}</td>
                        <td>Bs. {item.subtotal.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="carrito-total">
              <span>Total a cobrar:</span>
              <strong>Bs. {totalVenta.toFixed(2)}</strong>
            </div>

            <button
              className="btn-procesar"
              onClick={procesarVenta}
              disabled={carrito.length === 0}
            >
              Procesar Venta
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ventas-container">
      <div className="admin-header">
        <h2 className="titulo-seccion">Estadísticas de Ventas</h2>

        <div className="admin-acciones">
          <div className="filtros-box">
            <label>Filtrar por:</label>
            <select
              value={filtroTiempo}
              onChange={(e) => setFiltroTiempo(e.target.value)}
              className="select-filtro"
            >
              <option value="hoy">Hoy</option>
              <option value="ayer">Ayer</option>
              <option value="semana">Esta Semana</option>
              <option value="mes">Este Mes</option>
              <option value="fecha">Elegir Fecha Específica...</option>
            </select>
            {filtroTiempo === 'fecha' && (
              <input
                type="date"
                className="input-fecha"
                value={fechaEspecifica}
                onChange={(e) => setFechaEspecifica(e.target.value)}
              />
            )}
          </div>

          <div className="grafico-switch">
            <button
              type="button"
              className={
                tipoGrafico === 'barras' ? 'btn-tipo-grafico activo' : 'btn-tipo-grafico'
              }
              onClick={() => setTipoGrafico('barras')}
            >
              Barras
            </button>
            <button
              type="button"
              className={
                tipoGrafico === 'pastel' ? 'btn-tipo-grafico activo' : 'btn-tipo-grafico'
              }
              onClick={() => setTipoGrafico('pastel')}
            >
              Pastel
            </button>
          </div>

          <button
            type="button"
            className="btn-reporte-pdf"
            onClick={abrirVistaPreviaPdf}
          >
            Generar Reporte PDF
          </button>
        </div>
      </div>

      <div className="grafico-panel">
        <h3 className="grafico-titulo">
          Rendimiento por Empleado ({tipoGrafico === 'barras' ? 'Gráfico de Barras' : 'Gráfico de Pastel'})
        </h3>

        {estadisticas.length === 0 ? (
          <p className="texto-vacio">
            No hay ventas registradas para el periodo seleccionado.
          </p>
        ) : tipoGrafico === 'barras' ? (
          <div className="grafico-contenedor">
            {estadisticas.map((stat, index) => {
              const heightPercent = (stat.ventas / maxVentas) * 100;
              return (
                <div key={index} className="barra-grupo">
                  <span className="barra-valor">{stat.ventas} ventas</span>
                  <div className="barra-pista">
                    <div
                      className="barra-relleno"
                      style={{ height: `${heightPercent}%` }}
                    ></div>
                  </div>
                  <span className="barra-etiqueta">{stat.empleado}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="pastel-layout">
            <div
              className="pastel-circulo"
              style={{ background: fondoPastel }}
            >
              <div className="pastel-centro">
                <strong>{totalVentasReporte}</strong>
                <span>ventas</span>
              </div>
            </div>

            <div className="pastel-leyenda">
              {estadisticas.map((stat, index) => {
                const porcentaje =
                  totalVentasReporte > 0
                    ? ((stat.ventas / totalVentasReporte) * 100).toFixed(1)
                    : '0.0';
                const color = COLORES_PASTEL[index % COLORES_PASTEL.length];
                return (
                  <div key={index} className="pastel-item">
                    <span
                      className="pastel-color"
                      style={{ backgroundColor: color }}
                    ></span>
                    <div className="pastel-datos">
                      <strong>{stat.empleado}</strong>
                      <span>
                        Turno {stat.turno} · {stat.ventas} ventas · Bs.{' '}
                        {stat.monto.toFixed(2)}
                      </span>
                    </div>
                    <span className="pastel-porcentaje">{porcentaje}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {mostrarPreviewPdf && (
        <div className="pdf-modal-fondo">
          <div className="pdf-modal-caja">
            <div className="pdf-modal-top">
              <h3>Vista Previa del Documento PDF</h3>
              <span>Verifica todo el reporte antes de descargarlo</span>
            </div>

            <iframe
              src={pdfPreviewUrl}
              title="Vista previa del reporte PDF"
              className="pdf-iframe-visor"
            />

            <div className="pdf-modal-acciones">
              <button
                type="button"
                className="btn-pdf-cancelar"
                onClick={cerrarVistaPreviaPdf}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-pdf-descargar"
                onClick={descargarReportePDF}
              >
                Descargar PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}