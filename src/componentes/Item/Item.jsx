import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatearPrecio } from '../../utils/formato.js';
import Sello from '../Sello/Sello.jsx';
import styles from './Item.module.css';

// CARD presentacional: recibe los datos del producto por props y los muestra.
function Item({ id, nombre, precio, precioOriginal, descuento, invitacion, unidad, categoria, origen, imagen }) {
  // Si la foto no existe todavía, mostramos un recuadro de color con el nombre.
  const [imagenRota, setImagenRota] = useState(!imagen); // sin imagen cargada → recuadro de color

  return (
    <article className={styles.card}>
      <div className={styles.marco}>
      {imagenRota ? (
        <div className={`${styles.imagen} ${styles.sinFoto} ${styles[categoria]}`}>{nombre}</div>
      ) : (
        <img
          src={imagen}
          alt={nombre}
          className={styles.imagen}
          loading="lazy"
          onError={() => setImagenRota(true)}
        />
      )}
      {/* Sello de promoción: solo si el producto tiene un descuento vigente */}
      {descuento && <span className={styles.sello}><Sello descuento={descuento} tamano={64} /></span>}
      </div>

      <div className={styles.info}>
        <div className={styles.chips}>
          <span className={styles.chip}>{categoria}</span>
          {/* Renderizado condicional: solo si el producto tiene origen */}
          {origen && <span className={`${styles.chip} ${styles.origen}`}>Origen: {origen}</span>}
        </div>
        <h3 className={styles.nombre}>{nombre}</h3>
        <p className={styles.precio}>
          {precioOriginal && <s className={styles.tachado}>{formatearPrecio(precioOriginal)}</s>}{' '}
          {formatearPrecio(precio)} <span className={styles.unidad}>/ {unidad}</span>
        </p>
        {/* Solo si NO inició sesión y hay un descuento para clientes registrados */}
        {invitacion && (
          <p className={styles.invitacion}>
            🔒 -{invitacion}% para clientes registrados · <Link to="/registro">Registrate</Link>
          </p>
        )}
      </div>

      <Link to={`/producto/${id}`} className={`boton ${styles.boton}`}>
        Ver detalle
      </Link>
    </article>
  );
}

export default Item;
