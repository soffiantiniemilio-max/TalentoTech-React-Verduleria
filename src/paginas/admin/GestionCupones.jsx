import { useEffect, useState } from 'react';
import { obtenerCupones, crearCupon, actualizarCupon, eliminarCupon } from '../../services/cuponesServices.js';
import { obtenerProductos, actualizarProducto } from '../../services/productosServices.js';
import { hoy, fechaArgentina, fechaAGuardar, formatearMientrasEscribe, codigosDe } from '../../utils/promociones.js';
import Sello from '../../componentes/Sello/Sello.jsx';

const FORM_VACIO = { codigo: '', motivo: '', descuento: '', desde: '', hasta: '', soloRegistrados: false };

// Estado de una promoción según la fecha de hoy
const estadoDe = (c) => {
  const fecha = hoy();
  if (fecha < c.desde) return 'Programada';
  if (fecha > c.hasta) return 'Vencida';
  return 'Vigente';
};

// CRUD de promociones de ocasión (cupones): crear, eliminar y elegir a qué productos se aplican.
function GestionCupones() {
  const [cupones, setCupones] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [datos, setDatos] = useState(FORM_VACIO);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [abierta, setAbierta] = useState(null); // código de la promo cuya lista de productos está desplegada

  useEffect(() => {
    // Promise.all: pedimos las dos colecciones a la vez
    Promise.all([obtenerCupones(), obtenerProductos()])
      .then(([listaCupones, listaProductos]) => {
        setCupones(listaCupones);
        setProductos(listaProductos);
      })
      .catch(() => setError('No se pudieron cargar los datos.'))
      .finally(() => setCargando(false));
  }, []);

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;
    let valor = type === 'checkbox' ? checked : value;
    // en las fechas agregamos las barras solas mientras escribe
    if (name === 'desde' || name === 'hasta') valor = formatearMientrasEscribe(value);
    // en el código: mayúsculas y sin espacios ni símbolos ("Vamos Argentina" → "VAMOSARGENTINA")
    if (name === 'codigo') valor = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
    setDatos({ ...datos, [name]: valor });
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError(null);
    setMensaje(null);

    const codigo = datos.codigo.trim().toUpperCase(); // "navidad15" → "NAVIDAD15"
    const descuento = Number(datos.descuento);
    const desde = fechaAGuardar(datos.desde); // "20/12/2026" → "2026-12-20"
    const hasta = fechaAGuardar(datos.hasta);

    // Validaciones
    if (!/^[A-Z0-9]{3,20}$/.test(codigo)) return setError('El código debe tener de 3 a 20 letras o números, sin espacios.');
    if (!datos.motivo.trim()) return setError('Escribí el motivo (ej.: Navidad, 9 de Julio, partido de la Selección).');
    if (!Number.isInteger(descuento) || descuento < 1 || descuento > 90) return setError('El descuento debe ser un número entero entre 1 y 90.');
    if (!desde || !hasta) return setError('Escribí las fechas como dd/mm/aaaa (ej.: 20/12/2026).');
    if (hasta < desde) return setError('La fecha "hasta" no puede ser anterior a "desde".');

    try {
      const creado = await crearCupon({ codigo, motivo: datos.motivo.trim(), descuento, desde, hasta, soloRegistrados: datos.soloRegistrados });
      if (!creado) return setError(`La promoción ${codigo} ya existe.`);
      setCupones((prev) => [...prev, creado]);
      setDatos(FORM_VACIO);
      setAbierta(codigo); // desplegamos la lista para que elija los productos
      setMensaje(`Se creó ${codigo}. Ahora tildá los productos a los que se aplica.`);
    } catch {
      setError('No se pudo crear la promoción.');
    }
  };

  // Tildar / destildar un producto: agrega o saca el código de SU lista de promos.
  // Ya no se pisan: un producto puede tener varias y la tienda aplica la de mayor descuento.
  const alternarProducto = async (producto, codigo) => {
    const actuales = codigosDe(producto);
    const nuevos = actuales.includes(codigo)
      ? actuales.filter((c) => c !== codigo) // estaba → lo sacamos
      : [...actuales, codigo];               // no estaba → lo agregamos
    setError(null);
    try {
      // "cupon: null" limpia el campo viejo (una sola promo) de los productos que lo tenían
      await actualizarProducto(producto.id, { cupones: nuevos, cupon: null });
      setProductos((prev) => prev.map((p) => (p.id === producto.id ? { ...p, cupones: nuevos, cupon: null } : p)));
    } catch {
      setError(`No se pudo actualizar ${producto.nombre}.`);
    }
  };

  // Interruptor: abrir la promo a todos o dejarla solo para clientes registrados
  const alternarRegistrados = async (cupon) => {
    const nuevo = !cupon.soloRegistrados;
    setError(null);
    try {
      await actualizarCupon(cupon.codigo, { soloRegistrados: nuevo });
      setCupones((prev) => prev.map((c) => (c.codigo === cupon.codigo ? { ...c, soloRegistrados: nuevo } : c)));
    } catch {
      setError('No se pudo cambiar la promoción.');
    }
  };

  const borrar = async (codigo) => {
    setError(null);
    setMensaje(null);
    try {
      await eliminarCupon(codigo);
      // a los productos que la tenían les sacamos ese código de su lista
      const afectados = productos.filter((p) => codigosDe(p).includes(codigo));
      const sinEse = (p) => codigosDe(p).filter((c) => c !== codigo);
      await Promise.all(afectados.map((p) => actualizarProducto(p.id, { cupones: sinEse(p), cupon: null })));
      setProductos((prev) =>
        prev.map((p) => (codigosDe(p).includes(codigo) ? { ...p, cupones: sinEse(p), cupon: null } : p)),
      );
      setCupones((prev) => prev.filter((c) => c.codigo !== codigo));
      setMensaje(`Se eliminó ${codigo}. Los productos que la tenían vuelven a su precio normal.`);
    } catch {
      setError('No se pudo eliminar la promoción.');
    }
  };

  return (
    <div className="gestion">
      <form onSubmit={manejarEnvio} className="formulario">
        <h2>Nueva promoción</h2>
        <label className="campo">
          Código
          <input name="codigo" value={datos.codigo} onChange={manejarCambio} placeholder="NAVIDAD15" required />
          <small style={{ fontWeight: 400 }}>Solo letras y números, sin espacios (se acomoda solo).</small>
        </label>
        <label className="campo">
          Motivo
          <input name="motivo" value={datos.motivo} onChange={manejarCambio} placeholder="Navidad, 9 de Julio, partido de la Selección" required />
        </label>
        <label className="campo">
          Descuento (%)
          <input type="number" name="descuento" value={datos.descuento} onChange={manejarCambio} min="1" max="90" step="1" required />
        </label>
        <div className="filaCampos">
          <label className="campo">
            Desde
            <input name="desde" value={datos.desde} onChange={manejarCambio} placeholder="dd/mm/aaaa" inputMode="numeric" required />
          </label>
          <label className="campo">
            Hasta
            <input name="hasta" value={datos.hasta} onChange={manejarCambio} placeholder="dd/mm/aaaa" inputMode="numeric" required />
          </label>
        </div>
        <label className="campoCheck">
          <input type="checkbox" name="soloRegistrados" checked={datos.soloRegistrados} onChange={manejarCambio} />
          Solo para clientes registrados (con sesión iniciada)
        </label>
        <button type="submit" className="boton">Crear promoción</button>
      </form>

      <div className="gestionListado">
        {error && <p className="mensajeError" role="alert">{error}</p>}
        {mensaje && <p className="mensajeOk" role="status">{mensaje}</p>}
        {cargando ? (
          <p>Cargando promociones...</p>
        ) : cupones.length === 0 ? (
          <p>Todavía no hay promociones.</p>
        ) : (
          <ul className="listado">
            {cupones.map((c) => {
              const asignados = productos.filter((p) => codigosDe(p).includes(c.codigo));
              return (
                <li key={c.codigo} className="filaListado">
                  <Sello descuento={c.descuento} tamano={48} />
                  <div className="filaInfo" style={{ flex: 1 }}>
                    <strong>{c.codigo} · {c.motivo}</strong>
                    <span>{c.descuento}% · del {fechaArgentina(c.desde)} al {fechaArgentina(c.hasta)} · {estadoDe(c)}</span>
                    <span>{c.soloRegistrados ? '👤 Solo clientes registrados' : '🌐 Para todos'}</span>
                    <span>
                      {asignados.length === 0
                        ? '⚠ Todavía no se aplica a ningún producto'
                        : `Se aplica a: ${asignados.map((p) => p.nombre).join(', ')}`}
                    </span>
                  </div>
                  <div className="filaBotones">
                    <button type="button" className="botonSecundario" onClick={() => alternarRegistrados(c)}>
                      {c.soloRegistrados ? 'Abrir a todos' : 'Solo registrados'}
                    </button>
                    <button type="button" className="botonSecundario" onClick={() => setAbierta(abierta === c.codigo ? null : c.codigo)}>
                      {abierta === c.codigo ? 'Listo' : 'Elegir productos'}
                    </button>
                    <button type="button" className="botonPeligro" onClick={() => borrar(c.codigo)}>Eliminar</button>
                  </div>

                  {/* Lista de productos para tildar: solo en la promo desplegada */}
                  {abierta === c.codigo && (
                    <fieldset className="checklist">
                      <legend>¿A qué productos se aplica {c.codigo}?</legend>
                      <p className="ayudaChecklist">Si un producto tiene varias promos vigentes, se aplica la de mayor descuento (no se suman).</p>
                      {productos.map((p) => {
                        const otras = codigosDe(p).filter((cod) => cod !== c.codigo);
                        return (
                          <label key={p.id} className="campoCheck">
                            <input type="checkbox" checked={codigosDe(p).includes(c.codigo)} onChange={() => alternarProducto(p, c.codigo)} />
                            {p.nombre}
                            {otras.length > 0 && <small> (también: {otras.join(', ')})</small>}
                          </label>
                        );
                      })}
                    </fieldset>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default GestionCupones;
