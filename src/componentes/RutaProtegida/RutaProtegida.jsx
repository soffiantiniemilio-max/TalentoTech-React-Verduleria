import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

// Envuelve una página y decide si se puede ver.
// rolesPermitidos (opcional): por ejemplo ['admin'].
function RutaProtegida({ children, rolesPermitidos }) {
  const { usuario, cargando } = useAuth();

  // 1) Firebase todavía no respondió: esperamos (si no, al recargar te mandaría al login)
  if (cargando) return <p className="contenedor" style={{ padding: '48px 20px' }}>Cargando...</p>;

  // 2) No hay nadie logueado: al login
  if (!usuario) return <Navigate to="/login" replace />;

  // 3) Logueado pero sin permiso: al inicio
  if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) return <Navigate to="/" replace />;

  // 4) Todo bien: mostramos la página
  return children;
}

export default RutaProtegida;
