import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ItemDetail from '../ItemDetail/ItemDetail.jsx';
import { obtenerProductoDelCatalogo } from '../../services/productosServices.js';
import { useAuth } from '../../context/AuthContext.jsx';

// CONTAINER del detalle: lee el :id de la URL, busca el producto y se lo pasa a ItemDetail.
function ItemDetailContainer() {
  const { id } = useParams(); // llega como texto ("3"), igual que los ids de Firestore
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const { usuario } = useAuth();
  const logueado = Boolean(usuario);

  useEffect(() => {
    // getDoc trae UN documento por su id; si no existe, el servicio devuelve null
    obtenerProductoDelCatalogo(id, logueado)
      .then((encontrado) => setProducto(encontrado))
      .catch(() => setError('No se pudo cargar el producto.'))
      .finally(() => setCargando(false));
  }, [id, logueado]); // si cambia el id en la URL o la sesión, vuelve a buscar

  if (cargando) return <p className="contenedor" style={{ padding: '48px 20px' }}>Cargando producto...</p>;
  if (error) return <p className="contenedor" style={{ padding: '48px 20px' }}>⚠ {error}</p>;

  // Separamos "cargando" de "no encontrado"
  if (!producto) {
    return (
      <div className="contenedor" style={{ padding: '48px 20px' }}>
        <h1>Producto no encontrado</h1>
        <p>El producto que buscás no existe o ya no está disponible.</p>
        <Link to="/productos" className="boton">Ver productos</Link>
      </div>
    );
  }

  // key: si cambia de producto, ItemDetail arranca de cero (cantidad, avisos)
  return <ItemDetail key={producto.id} producto={producto} />;
}

export default ItemDetailContainer;
