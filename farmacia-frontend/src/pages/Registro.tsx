import { useState, type SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL, obtenerMensajeError } from '../data/usuarios';
import './Login.css';

function evaluarPassword(pass: string) {
  const tieneLargo = pass.length >= 8;
  const tieneMayuscula = /[A-Z]/.test(pass);
  const tieneNumero = /[0-9]/.test(pass);
  const tieneSimbolo = /[^A-Za-z0-9]/.test(pass);

  const puntaje =
    Number(tieneLargo) +
    Number(tieneMayuscula) +
    Number(tieneNumero) +
    Number(tieneSimbolo);

  let nivel: 'vacio' | 'debil' | 'media' | 'fuerte' = 'vacio';
  let etiqueta = '';

  if (pass.length > 0) {
    if (!tieneLargo || puntaje <= 2) {
      nivel = 'debil';
      etiqueta = 'Débil';
    } else if (puntaje === 3) {
      nivel = 'media';
      etiqueta = 'Intermedio';
    } else {
      nivel = 'fuerte';
      etiqueta = 'Fuerte';
    }
  }

  return {
    tieneLargo,
    tieneMayuscula,
    tieneNumero,
    tieneSimbolo,
    nivel,
    etiqueta
  };
}

export default function Registro() {
  const navigate = useNavigate();

  const [nombre, setNombre] = useState('');
  const [usuario, setUsuario] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [verPass, setVerPass] = useState(false);
  const [intentado, setIntentado] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState('');

  const fuerza = evaluarPassword(password);

  const validarNombre = (v: string) => {
    const aux = v.trim();
    if (aux.length < 3) return 'Debe tener al menos 3 caracteres.';
    if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/.test(aux)) {
      return 'Solo se permiten letras y espacios.';
    }
    return '';
  };

  const validarUsuario = (v: string) => {
    const aux = v.trim();
    if (aux.length < 4) return 'Debe tener al menos 4 caracteres.';
    if (!/^[a-zA-Z0-9._-]+$/.test(aux)) {
      return 'Solo letras, números, punto o guion (sin espacios).';
    }
    return '';
  };

  const validarCorreo = (v: string) => {
    const aux = v.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(aux)) {
      return 'Ingresa un correo electrónico válido.';
    }
    return '';
  };

  const validarConfirmar = (v: string) => {
    if (v !== password) return 'Las contraseñas no coinciden.';
    return '';
  };

  const errNombre = intentado || nombre.length > 0 ? validarNombre(nombre) : '';
  const errUsuario =
    intentado || usuario.length > 0 ? validarUsuario(usuario) : '';
  const errCorreo = intentado || correo.length > 0 ? validarCorreo(correo) : '';
  const errConfirmar =
    intentado || confirmar.length > 0 ? validarConfirmar(confirmar) : '';

  const handleRegistro = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIntentado(true);
    setErrorGeneral('');

    const r1 = validarNombre(nombre);
    const r2 = validarUsuario(usuario);
    const r3 = validarCorreo(correo);
    const r4 = validarConfirmar(confirmar);

    if (r1 || r2 || r3 || r4) {
      setErrorGeneral('Corrige los campos marcados antes de continuar.');
      return;
    }

    if (fuerza.nivel === 'vacio' || fuerza.nivel === 'debil') {
      setErrorGeneral(
        'La contraseña es débil. Usa al menos 8 caracteres combinando mayúsculas, números o símbolos.'
      );
      return;
    }

    try {
      await axios.post(`${API_URL}/usuarios`, {
        nombre: nombre.trim(),
        usuario: usuario.trim(),
        correo: correo.trim(),
        password,
        tipoPersona: 'empleado'
      });

      navigate('/login', {
        state: {
          mensaje: 'Cuenta creada correctamente. Ya puedes iniciar sesión.'
        }
      });
    } catch (err) {
      setErrorGeneral(
        obtenerMensajeError(err, 'No se pudo registrar la cuenta.')
      );
    }
  };

  return (
    <div className="login-container">
      <div className="login-box login-box-registro">
        <h2>Crear Cuenta</h2>
        <p>Registra tus datos para acceder a Farmacia Saavedra</p>

        {errorGeneral && <div className="login-error">{errorGeneral}</div>}

        <form onSubmit={handleRegistro} noValidate>
          <div className="auth-campo">
            <label>Nombre completo</label>
            <input
              type="text"
              placeholder="Ej. Ana López"
              className={errNombre ? 'input-invalido' : ''}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
            {errNombre && <span className="campo-error">{errNombre}</span>}
          </div>

          <div className="auth-campo">
            <label>Usuario</label>
            <input
              type="text"
              placeholder="Ej. alopez"
              className={errUsuario ? 'input-invalido' : ''}
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
            />
            {errUsuario && <span className="campo-error">{errUsuario}</span>}
          </div>

          <div className="auth-campo">
            <label>Correo electrónico</label>
            <input
              type="email"
              placeholder="nombre@correo.com"
              className={errCorreo ? 'input-invalido' : ''}
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
            {errCorreo && <span className="campo-error">{errCorreo}</span>}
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
              placeholder="Crea una contraseña segura"
              className={
                intentado && (fuerza.nivel === 'vacio' || fuerza.nivel === 'debil')
                  ? 'input-invalido'
                  : ''
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {password.length > 0 && (
              <div className="pass-indicador">
                <div className="pass-header">
                  <span>Seguridad de la contraseña:</span>
                  <strong className={`pass-texto-${fuerza.nivel}`}>
                    {fuerza.etiqueta}
                  </strong>
                </div>

                <div className="pass-barra-fondo">
                  <div
                    className={`pass-barra-relleno barra-${fuerza.nivel}`}
                  ></div>
                </div>

                <ul className="pass-reglas">
                  <li className={fuerza.tieneLargo ? 'regla-ok' : ''}>
                    Mínimo 8 caracteres
                  </li>
                  <li className={fuerza.tieneMayuscula ? 'regla-ok' : ''}>
                    Una letra mayúscula
                  </li>
                  <li className={fuerza.tieneNumero ? 'regla-ok' : ''}>
                    Un número
                  </li>
                  <li className={fuerza.tieneSimbolo ? 'regla-ok' : ''}>
                    Un símbolo (!@#$%...)
                  </li>
                </ul>
              </div>
            )}
          </div>

          <div className="auth-campo">
            <label>Confirmar contraseña</label>
            <input
              type={verPass ? 'text' : 'password'}
              placeholder="Repite tu contraseña"
              className={errConfirmar ? 'input-invalido' : ''}
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
            />
            {errConfirmar && (
              <span className="campo-error">{errConfirmar}</span>
            )}
          </div>

          <button type="submit" className="btn-login-submit">
            Registrar cuenta
          </button>
        </form>

        <div className="auth-links">
          <span>
            ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
          </span>
        </div>
      </div>
    </div>
  );
}