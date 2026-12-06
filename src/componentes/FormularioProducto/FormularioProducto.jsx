import { ORIGENES } from '../../utils/origenes.js';

const OTRO = '__otro'; // valor especial del select para "Otro (escribir)"

// Formulario PRESENTACIONAL: recibe los datos y las funciones por props.
// Es controlado: cada input muestra lo que hay en el estado (value / checked) y lo cambia con onChange.
function FormularioProducto({ datos, setDatos, onSubmit, onCancelar, editando, guardando }) {
  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;
    // los checkbox usan "checked", el resto "value"
    setDatos({ ...datos, [name]: type === 'checkbox' ? checked : value });
  };

  // El select de origen: si elige "Otro", vaciamos el origen y mostramos un campo de texto
  const manejarOrigen = (e) => {
    const valor = e.target.value;
    if (valor === OTRO) setDatos({ ...datos, origen: '', origenOtro: true });
    else setDatos({ ...datos, origen: valor, origenOtro: false });
  };

  return (
    <form onSubmit={onSubmit} className="formulario">
      <h2>{editando ? 'Editar producto' : 'Nuevo producto'}</h2>

      <label className="campo">
        Nombre
        <input name="nombre" value={datos.nombre} onChange={manejarCambio} required />
      </label>

      <div className="filaCampos">
        <label className="campo">
          Precio ($)
          <input type="number" name="precio" value={datos.precio} onChange={manejarCambio} min="1" step="any" required />
        </label>
        <label className="campo">
          Unidad
          <input name="unidad" value={datos.unidad} onChange={manejarCambio} placeholder="kg, unidad, frasco" required />
        </label>
        <label className="campo">
          Stock
          <input type="number" name="stock" value={datos.stock} onChange={manejarCambio} min="0" step="1" required />
        </label>
      </div>

      <div className="filaCampos">
        <label className="campo">
          Categoría
          <select name="categoria" value={datos.categoria} onChange={manejarCambio}>
            <option value="verdura">Verdura</option>
            <option value="fruta">Fruta</option>
            <option value="delicatessen">Delicatessen</option>
          </select>
        </label>
        <label className="campo">
          Origen
          <select name="origenSelect" value={datos.origenOtro ? OTRO : datos.origen} onChange={manejarOrigen}>
            <option value="">Sin especificar</option>
            {/* optgroup agrupa las opciones con un título (Argentina / Exterior) */}
            {ORIGENES.map((g) => (
              <optgroup key={g.grupo} label={g.grupo}>
                {g.opciones.map((o) => <option key={o} value={o}>{o}</option>)}
              </optgroup>
            ))}
            <option value={OTRO}>Otro (escribir)...</option>
          </select>
        </label>
      </div>

      {/* Renderizado condicional: solo si eligió "Otro" */}
      {datos.origenOtro && (
        <label className="campo">
          ¿De dónde viene?
          <input name="origen" value={datos.origen} onChange={manejarCambio} placeholder="Ej.: Misiones, Brasil, España" required />
        </label>
      )}

      <label className="campo">
        Imagen (ruta o URL)
        <input name="imagen" value={datos.imagen} onChange={manejarCambio} placeholder="/images/tomate.jpg" />
      </label>

      <label className="campo">
        Descripción
        <textarea name="descripcion" value={datos.descripcion} onChange={manejarCambio} rows="3" />
      </label>

      <label className="campoCheck">
        <input type="checkbox" name="oferta" checked={datos.oferta} onChange={manejarCambio} />
        En oferta (aparece en el inicio)
      </label>

      <div className="filaBotones">
        <button type="submit" className="boton" disabled={guardando}>
          {guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear producto'}
        </button>
        {editando && (
          <button type="button" className="botonSecundario" onClick={onCancelar}>Cancelar</button>
        )}
      </div>
    </form>
  );
}

export default FormularioProducto;
