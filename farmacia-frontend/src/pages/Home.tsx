import { useNavigate } from 'react-router-dom';
import FarmaciaImg from '../imagenes/Farmacia.jpg';
import CatalogoPublico from '../components/CatalogoPublico';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-layout">
      <header className="home-header">
        <a href="#inicio" className="header-brand">
          Farmacia <span>Saavedra</span>
        </a>
        <nav className="header-nav">
          <a href="#inicio">Inicio</a>
          <a href="#catalogo">Catálogo</a>
          <a href="#contacto">Contacto</a>
        </nav>
        <div className="header-auth">
          <button className="btn-login-nav" onClick={() => navigate('/login')}>
            Iniciar Sesión
          </button>
        </div>
      </header>

      <section
        id="inicio"
        className="home-hero"
        style={{ backgroundImage: `url(${FarmaciaImg})` }}
      >
        <div className="hero-overlay">
          <h4 className="welcome-text">BIENVENIDO A</h4>
          <h1>
            Farmacia <span>Saavedra</span>
          </h1>
          <p>
            Tu salud en las mejores manos. Estamos ubicados por la Plaza
            Triangular, frente al Estado Mayor y cerca de la Facultad de
            Medicina.
          </p>
          <div className="hero-buttons">
            <a href="#catalogo" className="btn-solid-link">
              Ver más
            </a>
          </div>
        </div>
      </section>

      <CatalogoPublico />

      <footer id="contacto" className="home-footer">
        <div className="footer-contacts">
          <div className="contact-item">
            <strong>Ubicación:</strong> Av. Saavedra, Plaza Triangular (Frente
            al Estado Mayor, por la Fac. de Medicina)
          </div>
          <div className="contact-item">
            <strong>Teléfono:</strong> +591 2 2223344
          </div>
          <div className="contact-item">
            <strong>Correo:</strong> contacto@farmaciasaavedra.com
          </div>
        </div>
      </footer>
    </div>
  );
}