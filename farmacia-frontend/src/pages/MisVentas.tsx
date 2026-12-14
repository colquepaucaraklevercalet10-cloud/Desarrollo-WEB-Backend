import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL, obtenerUsuarioActual } from '../data/usuarios';
import './MisVentas.css';

interface ItemVendido {
  nombre: string;
  cantidad: number;
  subtotal: number;
}

interface RegistroVenta {
  id: number;
  fecha: string;
  items: ItemVendido[];
  total: number;
}

export default function MisVentas() {
  const [ventas, setVentas] = useState<RegistroVenta[]>([]);
  const usuarioActual = obtenerUsuarioActual();

  useEffect(() => {
    const cargarMisVentas = async () => {
      const res = await axios.get(`${API_URL}/ventas`, {
        params: usuarioActual?.id ? { usuarioId: usuarioActual.id } : {}
      });
      setVentas(res.data);
    };
    cargarMisVentas();
  }, []);

  const totalRecaudado = ventas.reduce((acc, v) => acc + Number(v.total), 0);

  return (
    <div className="mis-ventas-container">
      <h2 className="titulo-seccion">Mis Ventas Realizadas</h2>

      <div className="resumen-tarjetas">
        <div className="tarjeta-kpi">
          <span className="kpi-etiqueta">Ventas Registradas</span>
          <strong className="kpi-valor">{ventas.length}</strong>
        </div>
        <div className="tarjeta-kpi">
          <span className="kpi-etiqueta">Total Recaudado</span>
          <strong className="kpi-valor">Bs. {totalRecaudado.toFixed(2)}</strong>
        </div>
      </div>

      <div className="tabla-panel">
        {ventas.length === 0 ? (
          <p className="texto-vacio">Aún no registraste ninguna venta.</p>
        ) : (
          <table className="tabla-mis-ventas">
            <thead>
              <tr>
                <th>Nro. Venta</th>
                <th>Fecha y Hora</th>
                <th>Medicamentos Vendidos</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {ventas.map((venta) => (
                <tr key={venta.id}>
                  <td className="texto-destacado">#{venta.id}</td>
                  <td>{venta.fecha}</td>
                  <td>
                    <ul className="lista-detalle">
                      {venta.items.map((item, idx) => (
                        <li key={idx}>
                          {item.nombre} (x{item.cantidad}) — Bs.{' '}
                          {Number(item.subtotal).toFixed(2)}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="monto-total">
                    Bs. {Number(venta.total).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}