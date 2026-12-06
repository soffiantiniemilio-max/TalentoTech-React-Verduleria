import { useEffect, useState } from 'react';
import ItemList from '../ItemList/ItemList.jsx';
import { obtenerCatalogo } from '../../services/productosServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import styles from './ItemListContainer.module.css';

const CATEGORIAS = [
  { id: 'todos', label: 'Todos' },
  { id: 'fruta', label: 'Frutas' },
  { id: 'verdura', label: 'Verduras' },
  { id: 'delicatessen', label: 'Delicatessen regionales' },
];

// CONTAINER: tiene la lógica (lectura de Firestore + estados) y le pasa los datos a ItemList.
// Props opcionales:
//  - filtro: función para quedarse con algunos productos (ej. las ofertas)
//  - limite: cuántos mostrar como máximo
//  - mostrarFiltros: si muestra los botones de categoría
function ItemListContainer({ filtro, limite, mostrarFiltros = false }) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [categoria, setCategoria] = useState('todos');
  const { usuario } = useAuth();
  const logueado = Boolean(usuario);

  // Lee los productos de Firestore con las promociones del día ya aplicadas.
  // Se vuelve a ejecutar si el cliente inicia o cierra sesión (cambian las promos para registrados).
  useEffect(() => {
    obtenerCatalogo(logueado)
      .then((datos) => setProductos(datos))
      .catch(() => setError('No se pudieron cargar los productos.'))
      .finally(() => setCargando(false));
  }, [logueado]);

  if (cargando) return <p className={styles.estado}>Cargando productos...</p>;
  if (error) return <p className={`${styles.estado} ${styles.error}`}>⚠ {error}</p>;

  // Aplicamos los filtros en orden.
  let visibles = filtro ? productos.filter(filtro) : productos;
  if (categoria !== 'todos') {
    visibles = visibles.filter((p) => p.categoria === categoria);
  }
  if (limite) {
    visibles = visibles.slice(0, limite);
  }

  return (
    <div className={styles.contenedor}>
      {mostrarFiltros && (
        <div className={styles.filtros} role="group" aria-label="Filtrar por categoría">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={cat.id === categoria}
              className={cat.id === categoria ? `${styles.filtro} ${styles.activo}` : styles.filtro}
              onClick={() => setCategoria(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      )}

      {visibles.length === 0 ? (
        <p className={styles.estado}>No hay productos en esta categoría.</p>
      ) : (
        <ItemList productos={visibles} />
      )}
    </div>
  );
}

export default ItemListContainer;
