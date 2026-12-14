import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  API_URL,
  guardarSesion,
  obtenerMensajeError
} from '../data/usuarios';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const avisoRegistro =
    (location.state as { mensaje?: string } | null)?.mensaje || '';

  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [verPass, setVerPass] = useState(false);
  const [captchaId, setCaptchaId] = useState('');
  const [pregunta, setPregunta] = useState('Cargando...');
  const [respuesta, setRespuesta] = useState('');
  const [error, setError] = useState('');

  const cargarCaptcha = async () => {
    try {
      const res = await axios.get(`${API_URL}/usuarios/captcha`);
      setCaptchaId(res.data.id);
      setPregunta(res.data.pregunta);
      setRespuesta('');
    } catch {
      setPregunta('Error de conexión');
    }
  };

  useEffect(() => {
    cargarCaptcha();
  }, []);

  const handleLogin = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post(`${API_URL}/usuarios/login`, {
        usuario: usuario.trim(),
        password,
        captchaId,
        captchaRespuesta: Number(respuesta)
      });

      guardarSesion(res.data);
      if (res.data.tipoPersona === 'admin') {
        navigate('/inventario');
      } else {
        navigate('/ventas');
      }
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo iniciar sesión.'));
      cargarCaptcha();
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Farmacia Saavedra</h2>
        <p>Inicia sesión para acceder al panel</p>

        {avisoRegistro && !error && (
          <div className="login-exito">{avisoRegistro}</div>
        )}
        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="auth-campo">
            <label>Usuario</label>
            <input
              type="text"
              placeholder="Ej. admin o alopez"
              required
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
            />
          </div>

          <div className="auth-campo">
            <div className="auth-label-fila">
              <label>Contraseña</label>
              <button
                type="button"
                className="btn-ver-pass"
                onClick={() => setVerPass(!verPass)}
              >
                {verPass ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            <input
              type={verPass ? 'text' : 'password'}
              placeholder="Ingresa tu contraseña"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="captcha-box">
            <div className="captcha-header">
              <span className="captcha-label">Verificación de seguridad</span>
              <button
                type="button"
                className="btn-captcha-refresh"
                onClick={cargarCaptcha}
              >
                Cambiar
              </button>
            </div>
            <div className="captcha-operacion">
              <span className="captcha-codigo">{pregunta}</span>
              <input
                type="number"
                className="captcha-input"
                placeholder="Resultado"
                required
                value={respuesta}
                onChange={(e) => setRespuesta(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn-login-submit">
            Ingresar
          </button>
        </form>

        <div className="auth-links">
          <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
          <span>
            ¿No tienes cuenta? <Link to="/registro">Crear cuenta</Link>
          </span>
          <Link to="/" className="auth-volver">
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}