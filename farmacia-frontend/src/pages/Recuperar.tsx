import { useState, type SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL, obtenerMensajeError } from '../data/usuarios';
import './Login.css';

export default function Recuperar() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState(1);
  const [correo, setCorreo] = useState('');
  const [codigoGenerado, setCodigoGenerado] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [verPass, setVerPass] = useState(false);
  const [error, setError] = useState('');

  const solicitarCodigo = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post(
        `${API_URL}/usuarios/solicitar-recuperacion`,
        { correo: correo.trim() }
      );
      setCodigoGenerado(res.data.codigo);
      setPaso(2);
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo generar el código.'));
    }
  };

  const cambiarClave = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (nuevaPassword !== confirmar) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    try {
      await axios.post(`${API_URL}/usuarios/restablecer-password`, {
        correo: correo.trim(),
        codigo: codigo.trim(),
        nuevaPassword
      });

      navigate('/login', {
        state: {
          mensaje: 'Contraseña restablecida con éxito. Ya puedes ingresar.'
        }
      });
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo cambiar la contraseña.'));
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Recuperar Contraseña</h2>
        <p>
          {paso === 1
            ? 'Ingresa tu correo registrado para generar un código de verificación'
            : 'Ingresa el código recibido y define tu nueva contraseña'}
        </p>

        {error && <div className="login-error">{error}</div>}

        {paso === 2 && codigoGenerado && (
          <div className="login-exito">
            Código de verificación generado: <strong>{codigoGenerado}</strong>
          </div>
        )}

        {paso === 1 ? (
          <form onSubmit={solicitarCodigo}>
            <div className="auth-campo">
              <label>Correo electrónico</label>
              <input
                type="email"
                placeholder="Ej. admin@farmaciasaavedra.com"
                required
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-login-submit">
              Generar código
            </button>
          </form>
        ) : (
          <form onSubmit={cambiarClave}>
            <div className="auth-campo">
              <label>Código de 6 dígitos</label>
              <input
                type="text"
                placeholder="Ej. 123456"
                required
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
              />
            </div>

            <div className="auth-campo">
              <div className="auth-label-fila">
                <label>Nueva contraseña</label>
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
                placeholder="Mínimo 8 caracteres, mayúscula y número"
                required
                value={nuevaPassword}
                onChange={(e) => setNuevaPassword(e.target.value)}
              />
            </div>

            <div className="auth-campo">
              <label>Confirmar contraseña</label>
              <input
                type={verPass ? 'text' : 'password'}
                placeholder="Repite la nueva contraseña"
                required
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-login-submit">
              Restablecer contraseña
            </button>
          </form>
        )}

        <div className="auth-links">
          <Link to="/login" className="auth-volver">
            Volver al inicio de sesión
          </Link>
        </div>
      </div>
    </div>
  );
}