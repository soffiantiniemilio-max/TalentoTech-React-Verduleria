import { useState } from 'react';
import { formatearPrecio } from '../../utils/formato.js';
import { codigosDe } from '../../utils/promociones.js';

// Listado PRESENTACIONAL con los botones Editar y Eliminar.
function ListadoProductos({ productos, onEditar, onEliminar }) {
  // Para no borrar por error: el primer clic pide confirmación en la misma fila
  const [porEliminar, setPorEliminar] = useState(null);

  if (productos.length === 0) return <p>No hay productos cargados.</p>;

  return (
    <ul className="listado">
      {productos.map((p) => (
        <li key={p.id} className="filaListado">
          <div className="filaInfo">
            <strong>{p.nombre}</strong>
            <span>
              {formatearPrecio(p.precio)} / {p.unidad} · Stock: {p.stock} · {p.categoria}
              {p.oferta && ' · 🏷 Oferta'}
              {codigosDe(p).length > 0 && ` · 🎉 ${codigosDe(p).join(', ')}`}
            </span>
          </div>
          <div className="filaBotones">
            {porEliminar === p.id ? (
              <>
                <span>¿Eliminar?</span>
                <button type="button" className="botonPeligro" onClick={() => { onEliminar(p); setPorEliminar(null); }}>Sí, eliminar</button>
                <button type="button" className="botonSecundario" onClick={() => setPorEliminar(null)}>No</button>
              </>
            ) : (
              <>
                <button type="button" className="botonSecundario" onClick={() => onEditar(p)}>Editar</button>
                <button type="button" className="botonPeligro" onClick={() => setPorEliminar(p.id)}>Eliminar</button>
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default ListadoProductos;
