import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './styles/global.css';

import Home from './pages/Home';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Recuperar from './pages/Recuperar';
import Layout from './components/Layout';
import Inventario from './pages/Inventario';
import Empleados from './pages/Empleados';
import Accesos from './pages/Accesos';
import Ventas from './pages/Ventas';
import MisVentas from './pages/MisVentas';
import CatalogoAdmin from './pages/CatalogoAdmin';
import Perfil from './pages/Perfil';
import Pedidos from './pages/Pedidos';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<Recuperar />} />

        <Route element={<Layout />}>
          <Route path="/inventario" element={<Inventario />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/catalogo-admin" element={<CatalogoAdmin />} />
          <Route path="/empleados" element={<Empleados />} />
          <Route path="/accesos" element={<Accesos />} />
          <Route path="/ventas" element={<Ventas />} />
          <Route path="/mis-ventas" element={<MisVentas />} />
          <Route path="/perfil" element={<Perfil />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;