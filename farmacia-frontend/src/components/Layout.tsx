import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  API_URL,
  cerrarSesion,
  obtenerUsuarioActual
} from '../data/usuarios';
import './Layout.css';

export default function Layout() {
  const navigate = useNavigate();
  const tipoPersona = localStorage.getItem('tipoPersona') || 'empleado';
  const esAdmin = tipoPersona === 'admin';
  const usuarioActual = obtenerUsuarioActual();

  const handleLogout = async () => {
    if (usuarioActual) {
      try {
        await axios.post(`${API_URL}/usuarios/logout`, {
          usuario: usuarioActual.usuario
        });
      } catch {}
    }
    cerrarSesion();
    navigate('/');
  };

  return (
    <div className="layout-container">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">FS</div>
          <div>
            <h2 className="logo">Farmacia Saavedra</h2>
            <span className="brand-role">
              {esAdmin ? 'Administración' : 'Punto de Venta'}
            </span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-label">Operaciones</span>
          <ul>
            <li>
              <NavLink to="/ventas">
                {esAdmin ? 'Estadísticas de Ventas' : 'Nueva Venta'}
              </NavLink>
            </li>
            {!esAdmin && (
              <li>
                <NavLink to="/mis-ventas">Mis Ventas</NavLink>
              </li>
            )}
            <li>
              <NavLink to="/inventario">
                {esAdmin ? 'Inventario' : 'Consulta Inventario'}
              </NavLink>
            </li>
          </ul>

          {esAdmin && (
            <>
              <span className="nav-label">Gestión</span>
              <ul>
                <li>
                  <NavLink to="/pedidos">Pedidos a Laboratorios</NavLink>
                </li>
                <li>
                  <NavLink to="/catalogo-admin">Catálogo Público</NavLink>
                </li>
                <li>
                  <NavLink to="/empleados">Empleados</NavLink>
                </li>
                <li>
                  <NavLink to="/accesos">Logs de Acceso</NavLink>
                </li>
              </ul>
            </>
          )}

          <span className="nav-label">Cuenta</span>
          <ul>
            <li>
              <NavLink to="/perfil">Mi Perfil</NavLink>
            </li>
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-sucursal">
            Sucursal Plaza Triangular · Av. Saavedra
          </div>
          <div className="topbar-usuario">
            <span className="usuario-dot"></span>
            {usuarioActual
              ? usuarioActual.nombre
              : esAdmin
                ? 'Administrador'
                : 'Vendedor en turno'}
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}