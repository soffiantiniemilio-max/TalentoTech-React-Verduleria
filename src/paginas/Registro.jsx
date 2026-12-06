import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { mensajeDeError } from '../utils/erroresAuth.js';

// Registro de clientes: crean su cuenta con rol "usuario" (no pueden entrar al panel admin).
function Registro() {
  const { usuario, registrarse } = useAuth();
  const navigate = useNavigate();
  const [datos, setDatos] = useState({ email: '', password: '', repetir: '' });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  const manejarCambio = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError(null);
    // Validamos antes de molestar a Firebase
    if (datos.password !== datos.repetir) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setEnviando(true);
    try {
      await registrarse(datos.email, datos.password); // Firebase además deja la sesión iniciada
      navigate('/');
    } catch (err) {
      setError(mensajeDeError(err.code));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="contenedor formularioPagina">
      <h1>Crear cuenta</h1>
      <form onSubmit={manejarEnvio} className="formulario">
        <label className="campo">
          Email
          <input type="email" name="email" value={datos.email} onChange={manejarCambio} autoComplete="email" required />
        </label>
        <label className="campo">
          Contraseña (mínimo 6 caracteres)
          <input type="password" name="password" value={datos.password} onChange={manejarCambio} autoComplete="new-password" minLength={6} required />
        </label>
        <label className="campo">
          Repetir contraseña
          <input type="password" name="repetir" value={datos.repetir} onChange={manejarCambio} autoComplete="new-password" minLength={6} required />
        </label>
        {error && <p className="mensajeError">{error}</p>}
        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? 'Creando cuenta...' : 'Registrarme'}
        </button>
      </form>
      <p>¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></p>
    </section>
  );
}

export default Registro;
