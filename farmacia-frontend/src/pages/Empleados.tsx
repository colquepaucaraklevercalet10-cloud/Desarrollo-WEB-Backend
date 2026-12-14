import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import {
  API_URL,
  obtenerMensajeError,
  type UsuarioCuenta
} from '../data/usuarios';
import './Empleados.css';

const TURNOS = [
  'Mañana (08:00 - 16:00)',
  'Tarde (14:00 - 22:00)',
  'Noche (22:00 - 08:00)'
];

export default function Empleados() {
  const [empleados, setEmpleados] = useState<UsuarioCuenta[]>([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [idEditando, setIdEditando] = useState<number | null>(null);

  const [nombre, setNombre] = useState('');
  const [usuario, setUsuario] = useState('');
  const [telefono, setTelefono] = useState('');
  const [turno, setTurno] = useState(TURNOS[0]);
  const [activo, setActivo] = useState(true);

  const cargarEmpleados = async () => {
    const res = await axios.get(`${API_URL}/usuarios`);
    setEmpleados(res.data);
  };

  useEffect(() => {
    cargarEmpleados();
  }, []);

  const abrirNuevo = () => {
    setIdEditando(null);
    setNombre('');
    setUsuario('');
    setTelefono('');
    setTurno(TURNOS[0]);
    setActivo(true);
    setMostrarModal(true);
  };

  const abrirEditar = (emp: UsuarioCuenta) => {
    setIdEditando(emp.id);
    setNombre(emp.nombre);
    setUsuario(emp.usuario);
    setTelefono(emp.telefono);
    setTurno(emp.turno || TURNOS[0]);
    setActivo(emp.activo);
    setMostrarModal(true);
  };

  const guardarEmpleado = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      if (idEditando !== null) {
        await axios.patch(`${API_URL}/usuarios/${idEditando}`, {
          nombre,
          usuario,
          telefono,
          turno,
          activo
        });
      } else {
        await axios.post(`${API_URL}/usuarios`, {
          nombre,
          usuario,
          telefono,
          turno,
          tipoPersona: 'empleado',
          activo
        });
      }
      setMostrarModal(false);
      cargarEmpleados();
    } catch (err) {
      alert(obtenerMensajeError(err, 'No se pudo guardar el empleado.'));
    }
  };

  const darDeBaja = async (id: number) => {
    await axios.delete(`${API_URL}/usuarios/${id}`);
    cargarEmpleados();
  };

  return (
    <div className="empleados-container">
      <div className="empleados-header">
        <h2 className="titulo-seccion">Control de Empleados</h2>
        <button className="btn-nuevo-emp" onClick={abrirNuevo}>
          + Agregar Empleado
        </button>
      </div>

      <div className="tabla-emp-panel">
        <table className="tabla-empleados">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Usuario</th>
              <th>Teléfono</th>
              <th>Turno de Trabajo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {empleados.map((emp) => (
              <tr key={emp.id}>
                <td className="emp-nombre">{emp.nombre}</td>
                <td>{emp.usuario}</td>
                <td>{emp.telefono || '-'}</td>
                <td className="emp-turno">{emp.turno}</td>
                <td>
                  <span
                    className={emp.activo ? 'badge-activo' : 'badge-inactivo'}
                  >
                    {emp.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  <div className="pedido-acciones">
                    <button
                      className="btn-editar-emp"
                      onClick={() => abrirEditar(emp)}
                    >
                      Editar
                    </button>
                    {emp.activo && emp.tipoPersona !== 'admin' && (
                      <button
                        className="btn-anular"
                        onClick={() => darDeBaja(emp.id)}
                      >
                        Baja
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {mostrarModal && (
        <div className="emp-modal-fondo">
          <div className="emp-modal-caja">
            <h3>
              {idEditando !== null ? 'Editar Empleado' : 'Registrar Empleado'}
            </h3>
            <form onSubmit={guardarEmpleado} className="emp-modal-form">
              <div className="emp-campo">
                <label>Nombre completo:</label>
                <input
                  type="text"
                  placeholder="Ej. María Fernández"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>

              <div className="emp-campo-doble">
                <div className="emp-campo">
                  <label>Usuario de acceso:</label>
                  <input
                    type="text"
                    placeholder="Ej. mfernandez"
                    value={usuario}
                    onChange={(e) => setUsuario(e.target.value)}
                    required
                  />
                </div>

                <div className="emp-campo">
                  <label>Teléfono:</label>
                  <input
                    type="text"
                    placeholder="Ej. 70123456"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="emp-campo-doble">
                <div className="emp-campo">
                  <label>Turno asignado:</label>
                  <select
                    value={turno}
                    onChange={(e) => setTurno(e.target.value)}
                  >
                    {TURNOS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="emp-campo">
                  <label>Estado:</label>
                  <select
                    value={activo ? 'Activo' : 'Inactivo'}
                    onChange={(e) => setActivo(e.target.value === 'Activo')}
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>
              </div>

              <div className="emp-modal-acciones">
                <button
                  type="button"
                  className="btn-emp-cancelar"
                  onClick={() => setMostrarModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-emp-guardar">
                  {idEditando !== null ? 'Guardar Cambios' : 'Registrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}