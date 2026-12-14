import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../data/usuarios';
import './Empleados.css';

interface RegistroAcceso {
  id: number;
  usuario: string;
  ip: string;
  evento: string;
  browser: string;
  fecha: string;
  hora: string;
}

export default function Accesos() {
  const [accesos, setAccesos] = useState<RegistroAcceso[]>([]);

  const cargarAccesos = async () => {
    const res = await axios.get(`${API_URL}/accesos`);
    setAccesos(res.data);
  };

  useEffect(() => {
    cargarAccesos();
  }, []);

  return (
    <div className="empleados-container">
      <div className="empleados-header">
        <h2 className="titulo-seccion">Logs de Acceso al Sistema</h2>
        <button className="btn-nuevo-emp" onClick={cargarAccesos}>
          Actualizar
        </button>
      </div>

      <div className="tabla-emp-panel">
        <table className="tabla-empleados">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>IP</th>
              <th>Evento</th>
              <th>Navegador</th>
              <th>Fecha</th>
              <th>Hora</th>
            </tr>
          </thead>
          <tbody>
            {accesos.map((acc) => (
              <tr key={acc.id}>
                <td className="emp-nombre">{acc.usuario}</td>
                <td>{acc.ip}</td>
                <td>
                  <span
                    className={
                      acc.evento === 'ingreso'
                        ? 'badge-activo'
                        : 'badge-inactivo'
                    }
                  >
                    {acc.evento === 'ingreso' ? 'Ingreso' : 'Salida'}
                  </span>
                </td>
                <td>{acc.browser}</td>
                <td>{acc.fecha}</td>
                <td>{acc.hora}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}