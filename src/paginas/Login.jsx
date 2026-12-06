import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { mensajeDeError } from '../utils/erroresAuth.js';

function Login() {
  const { usuario, iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const [datos, setDatos] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // Si ya está logueado, no tiene sentido mostrar el login
  if (usuario) return <Navigate to={usuario.rol === 'admin' ? '/admin' : '/'} replace />;

  // Un solo manejador para los dos inputs: usa el "name" de cada uno
  const manejarCambio = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  const manejarEnvio = async (e) => {
    e.preventDefault(); // evita que el form recargue la página
    setError(null);
    setEnviando(true);
    try {
      await iniciarSesion(datos.email, datos.password);
      navigate('/admin'); // si no es admin, la ruta protegida lo manda al inicio
    } catch (err) {
      setError(mensajeDeError(err.code));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="contenedor formularioPagina">
      <h1>Iniciar sesión</h1>
      <form onSubmit={manejarEnvio} className="formulario">
        <label className="campo">
          Email
          <input type="email" name="email" value={datos.email} onChange={manejarCambio} autoComplete="email" required />
        </label>
        <label className="campo">
          Contraseña
          <input type="password" name="password" value={datos.password} onChange={manejarCambio} autoComplete="current-password" required />
        </label>
        {error && <p className="mensajeError">{error}</p>}
        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>
      <p>¿No tenés cuenta? <Link to="/registro">Registrate</Link></p>
    </section>
  );
}

export default Login;
