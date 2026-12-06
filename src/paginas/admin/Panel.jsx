import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

// Layout del panel admin: título + pestañas. Cada sección se pinta en el <Outlet />.
function Panel() {
  const { usuario } = useAuth();
  const clase = ({ isActive }) => (isActive ? 'pestana pestanaActiva' : 'pestana');

  return (
    <section className="contenedor formularioPagina">
      <div>
        <h1>Panel de administración</h1>
        <p style={{ margin: 0 }}>Sesión iniciada como {usuario.email}</p>
      </div>
      <nav className="pestanas" aria-label="Secciones del panel">
        <NavLink to="productos" className={clase}>Productos</NavLink>
        <NavLink to="cupones" className={clase}>Promociones (cupones)</NavLink>
      </nav>
      <Outlet />
    </section>
  );
}

export default Panel;
