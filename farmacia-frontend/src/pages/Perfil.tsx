import { useState, type SyntheticEvent } from 'react';
import axios from 'axios';
import {
  API_URL,
  guardarSesion,
  obtenerMensajeError,
  obtenerUsuarioActual,
  type UsuarioCuenta
} from '../data/usuarios';
import './Perfil.css';

function evaluarSeguridad(pass: string) {
  const largo = pass.length >= 8;
  const mayuscula = /[A-Z]/.test(pass);
  const numero = /[0-9]/.test(pass);
  const simbolo = /[^A-Za-z0-9]/.test(pass);

  const puntaje =
    Number(largo) + Number(mayuscula) + Number(numero) + Number(simbolo);

  let nivel: 'vacio' | 'debil' | 'media' | 'fuerte' = 'vacio';
  let texto = 'Sin definir';
  let segmentosActivos = 0;

  if (pass.length > 0) {
    if (!largo || puntaje <= 2) {
      nivel = 'debil';
      texto = 'Débil';
      segmentosActivos = puntaje <= 1 ? 1 : 2;
    } else if (puntaje === 3) {
      nivel = 'media';
      texto = 'Intermedio';
      segmentosActivos = 3;
    } else {
      nivel = 'fuerte';
      texto = 'Fuerte';
      segmentosActivos = 4;
    }
  }

  return {
    largo,
    mayuscula,
    numero,
    simbolo,
    nivel,
    texto,
    segmentosActivos
  };
}

export default function Perfil() {
  const [actual, setActual] = useState<UsuarioCuenta | null>(() =>
    obtenerUsuarioActual()
  );

  const [nombre, setNombre] = useState(actual?.nombre || '');
  const [usuario, setUsuario] = useState(actual?.usuario || '');
  const [correo, setCorreo] = useState(actual?.correo || '');
  const [msgDatos, setMsgDatos] = useState('');
  const [errDatos, setErrDatos] = useState('');

  const [passActual, setPassActual] = useState('');
  const [passNueva, setPassNueva] = useState('');
  const [passConfirmar, setPassConfirmar] = useState('');
  const [verPass, setVerPass] = useState(false);
  const [msgPass, setMsgPass] = useState('');
  const [errPass, setErrPass] = useState('');

  if (!actual) {
    return (
      <div className="perfil-container">
        <h2 className="titulo-seccion">Mi Perfil</h2>
        <div className="perfil-card">
          <p className="perfil-sub">No se encontró una sesión activa.</p>
        </div>
      </div>
    );
  }

  const fuerza = evaluarSeguridad(passNueva);

  const errNombre =
    nombre.trim().length > 0 &&
    (nombre.trim().length < 3 ||
      !/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/.test(nombre.trim()))
      ? 'Usa al menos 3 letras y sin caracteres especiales.'
      : '';

  const errUsuario =
    usuario.trim().length > 0 &&
    (usuario.trim().length < 4 || !/^[a-zA-Z0-9._-]+$/.test(usuario.trim()))
      ? 'Mínimo 4 caracteres sin espacios.'
      : '';

  const errCorreo =
    correo.trim().length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())
      ? 'Correo electrónico no válido.'
      : '';

  const errConfirmar =
    passConfirmar.length > 0 && passConfirmar !== passNueva
      ? 'Las contraseñas no coinciden.'
      : '';

  const guardarDatos = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMsgDatos('');
    setErrDatos('');

    const n = nombre.trim();
    const u = usuario.trim();
    const c = correo.trim();

    if (errNombre || errUsuario || errCorreo || !n || !u || !c) {
      setErrDatos('Revisa los campos de información personal.');
      return;
    }

    try {
      const res = await axios.patch(`${API_URL}/usuarios/${actual.id}`, {
        nombre: n,
        usuario: u,
        correo: c
      });
      guardarSesion(res.data);
      setActual(res.data);
      setMsgDatos('Datos personales actualizados correctamente.');
    } catch (err) {
      setErrDatos(obtenerMensajeError(err, 'No se pudieron guardar los datos.'));
    }
  };

  const cambiarPassword = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMsgPass('');
    setErrPass('');

    if (fuerza.nivel === 'vacio' || fuerza.nivel === 'debil') {
      setErrPass(
        'La nueva contraseña es débil. Completa los requisitos para reforzarla.'
      );
      return;
    }

    if (passNueva !== passConfirmar) {
      setErrPass('La confirmación no coincide con la nueva contraseña.');
      return;
    }

    try {
      await axios.patch(`${API_URL}/usuarios/${actual.id}/password`, {
        passActual,
        passNueva
      });
      setPassActual('');
      setPassNueva('');
      setPassConfirmar('');
      setMsgPass('Contraseña actualizada con éxito.');
    } catch (err) {
      setErrPass(
        obtenerMensajeError(err, 'No se pudo actualizar la contraseña.')
      );
    }
  };

  const inicial = actual.nombre.trim().charAt(0).toUpperCase() || 'U';

  return (
    <div className="perfil-container">
      <div className="perfil-encabezado">
        <div className="perfil-avatar">{inicial}</div>
        <div>
          <h2 className="titulo-seccion">{actual.nombre}</h2>
          <span className="perfil-rol-badge">
            {actual.tipoPersona === 'admin'
              ? 'Cuenta de Administrador'
              : 'Cuenta de Empleado'}
          </span>
        </div>
      </div>

      <div className="perfil-grid">
        <section className="perfil-card">
          <h3>Datos Personales</h3>
          <p className="perfil-sub">
            Actualiza tu nombre, usuario de acceso y correo electrónico.
          </p>

          {errDatos && <div className="perfil-alerta-error">{errDatos}</div>}
          {msgDatos && <div className="perfil-alerta-ok">{msgDatos}</div>}

          <form onSubmit={guardarDatos} className="perfil-form" noValidate>
            <div className="perfil-campo">
              <label>Nombre completo</label>
              <input
                type="text"
                className={errNombre ? 'perfil-invalido' : ''}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
              {errNombre && <span className="perfil-error-txt">{errNombre}</span>}
            </div>

            <div className="perfil-campo">
              <label>Usuario de inicio de sesión</label>
              <input
                type="text"
                className={errUsuario ? 'perfil-invalido' : ''}
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                required
              />
              {errUsuario && (
                <span className="perfil-error-txt">{errUsuario}</span>
              )}
            </div>

            <div className="perfil-campo">
              <label>Correo electrónico</label>
              <input
                type="email"
                className={errCorreo ? 'perfil-invalido' : ''}
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                required
              />
              {errCorreo && <span className="perfil-error-txt">{errCorreo}</span>}
            </div>

            <div className="perfil-campo">
              <label>Tipo de cuenta</label>
              <input
                type="text"
                value={
                  actual.tipoPersona === 'admin' ? 'Administrador' : 'Empleado'
                }
                disabled
              />
            </div>

            <button type="submit" className="perfil-btn-primario">
              Guardar cambios
            </button>
          </form>
        </section>

        <section className="perfil-card">
          <h3>Seguridad y Contraseña</h3>
          <p className="perfil-sub">
            Verifica la fortaleza de tu nueva contraseña antes de guardarla.
          </p>

          {errPass && <div className="perfil-alerta-error">{errPass}</div>}
          {msgPass && <div className="perfil-alerta-ok">{msgPass}</div>}

          <form onSubmit={cambiarPassword} className="perfil-form" noValidate>
            <div className="perfil-campo">
              <label>Contraseña actual</label>
              <input
                type={verPass ? 'text' : 'password'}
                placeholder="Ingresa tu contraseña actual"
                value={passActual}
                onChange={(e) => setPassActual(e.target.value)}
                required
              />
            </div>

            <div className="perfil-campo">
              <div className="perfil-label-fila">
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
                placeholder="Escribe una contraseña segura"
                value={passNueva}
                onChange={(e) => setPassNueva(e.target.value)}
                required
              />
            </div>

            <div className="seguridad-panel">
              <div className="seguridad-top">
                <span>Nivel de seguridad</span>
                <span className={`seguridad-pill pill-${fuerza.nivel}`}>
                  {fuerza.texto}
                </span>
              </div>

              <div className="seguridad-segmentos">
                {[1, 2, 3, 4].map((num) => (
                  <div
                    key={num}
                    className={
                      num <= fuerza.segmentosActivos
                        ? `segmento seg-${fuerza.nivel}`
                        : 'segmento'
                    }
                  ></div>
                ))}
              </div>

              <div className="seguridad-checklist">
                <div className={fuerza.largo ? 'check-item ok' : 'check-item'}>
                  <span className="check-circulo">
                    {fuerza.largo ? '✓' : ''}
                  </span>
                  Mínimo 8 caracteres
                </div>
                <div
                  className={fuerza.mayuscula ? 'check-item ok' : 'check-item'}
                >
                  <span className="check-circulo">
                    {fuerza.mayuscula ? '✓' : ''}
                  </span>
                  Una mayúscula (A-Z)
                </div>
                <div className={fuerza.numero ? 'check-item ok' : 'check-item'}>
                  <span className="check-circulo">
                    {fuerza.numero ? '✓' : ''}
                  </span>
                  Un número (0-9)
                </div>
                <div
                  className={fuerza.simbolo ? 'check-item ok' : 'check-item'}
                >
                  <span className="check-circulo">
                    {fuerza.simbolo ? '✓' : ''}
                  </span>
                  Un símbolo (!@#$)
                </div>
              </div>
            </div>

            <div className="perfil-campo">
              <label>Confirmar nueva contraseña</label>
              <input
                type={verPass ? 'text' : 'password'}
                placeholder="Repite la nueva contraseña"
                className={errConfirmar ? 'perfil-invalido' : ''}
                value={passConfirmar}
                onChange={(e) => setPassConfirmar(e.target.value)}
                required
              />
              {errConfirmar && (
                <span className="perfil-error-txt">{errConfirmar}</span>
              )}
            </div>

            <button type="submit" className="perfil-btn-primario">
              Actualizar contraseña
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}