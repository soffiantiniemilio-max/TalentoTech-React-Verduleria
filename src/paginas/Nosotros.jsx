import { useEffect, useState } from 'react';
import { obtenerEquipo } from '../services/equipoServices.js';
import styles from './Nosotros.module.css';

// Página Nosotros: el equipo se lee de la colección "equipo" de Firestore.
function Nosotros() {
  const [equipo, setEquipo] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    obtenerEquipo()
      .then((datos) => setEquipo(datos))
      .catch(() => setError('No se pudo cargar el equipo.'))
      .finally(() => setCargando(false));
  }, []);

  return (
    <section className={`contenedor ${styles.pagina}`}>
      <h1>Nosotros</h1>
      <p className={styles.bajada}>
        Somos una verdulería de barrio en Pilar. Elegimos la mercadería cada mañana y te la llevamos a tu casa.
      </p>

      {cargando && <p>Cargando equipo...</p>}
      {error && <p>⚠ {error}</p>}

      <ul className={styles.grilla}>
        {equipo.map((persona) => (
          <li key={persona.id} className={styles.tarjeta}>
            <span className={styles.avatar} aria-hidden="true">{persona.nombre.charAt(0)}</span>
            <h2 className={styles.nombre}>{persona.nombre}</h2>
            <p className={styles.rol}>{persona.rol}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Nosotros;
