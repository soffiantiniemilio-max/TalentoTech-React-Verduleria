import { useEffect, useState } from 'react';
import FormularioProducto from '../../componentes/FormularioProducto/FormularioProducto.jsx';
import ListadoProductos from '../../componentes/ListadoProductos/ListadoProductos.jsx';
import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from '../../services/productosServices.js';
import { LISTA_ORIGENES } from '../../utils/origenes.js';

const FORM_VACIO = {
  nombre: '', precio: '', unidad: 'kg', stock: '', categoria: 'verdura',
  origen: '', origenOtro: false, oferta: false, imagen: '', descripcion: '',
};

// Devuelve un mensaje de error, o null si todo está bien.
const validar = (datos) => {
  const precio = Number(datos.precio);
  const stock = Number(datos.stock);
  if (!datos.nombre.trim()) return 'El nombre es obligatorio.';
  if (datos.precio === '' || !Number.isFinite(precio) || precio <= 0) return 'El precio debe ser un número mayor a 0.';
  if (datos.stock === '' || !Number.isInteger(stock) || stock < 0) return 'El stock debe ser un número entero, 0 o más.';
  if (!datos.unidad.trim()) return 'La unidad es obligatoria (kg, unidad, frasco...).';
  if (datos.origenOtro && !datos.origen.trim()) return 'Escribí de dónde viene el producto.';
  return null;
};

// Pasa los datos del formulario (todo texto) al formato que guardamos en Firestore.
const armarProducto = (datos) => ({
  nombre: datos.nombre.trim(),
  precio: Number(datos.precio),
  unidad: datos.unidad.trim(),
  stock: Number(datos.stock),
  categoria: datos.categoria,
  origen: datos.origen.trim() || null, // origenOtro no se guarda: solo sirve para el formulario
  oferta: datos.oferta,
  imagen: datos.imagen.trim(),
  descripcion: datos.descripcion.trim(),
});

// CONTAINER del CRUD de productos: tiene los estados y llama a los servicios.
function GestionProductos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [datosForm, setDatosForm] = useState(FORM_VACIO);
  const [productoAEditar, setProductoAEditar] = useState(null); // null = estamos creando
  const [guardando, setGuardando] = useState(false);

  // READ
  useEffect(() => {
    obtenerProductos()
      .then((datos) => setProductos(datos))
      .catch(() => setError('No se pudieron cargar los productos.'))
      .finally(() => setCargando(false));
  }, []);

  const limpiarFormulario = () => {
    setDatosForm(FORM_VACIO);
    setProductoAEditar(null);
  };

  // Botón "Editar" del listado: carga el producto en el formulario
  const empezarEdicion = (producto) => {
    setProductoAEditar(producto);
    setDatosForm({
      ...producto,
      precio: String(producto.precio),
      stock: String(producto.stock),
      origen: producto.origen ?? '',
      // si el origen guardado no está en la lista, fue escrito a mano
      origenOtro: Boolean(producto.origen) && !LISTA_ORIGENES.includes(producto.origen),
      oferta: Boolean(producto.oferta),
      imagen: producto.imagen ?? '',
      descripcion: producto.descripcion ?? '',
    });
    setError(null);
    setMensaje(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // CREATE y UPDATE: el mismo formulario sirve para las dos cosas
  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError(null);
    setMensaje(null);

    const problema = validar(datosForm);
    if (problema) {
      setError(problema);
      return;
    }

    const producto = armarProducto(datosForm);
    setGuardando(true);
    try {
      if (productoAEditar) {
        // UPDATE: reemplazamos solo el producto editado en la lista
        const actualizado = await actualizarProducto(productoAEditar.id, producto);
        // { ...p, ...actualizado }: mezclamos para no perder lo que el formulario no toca (ej. sus promociones)
        setProductos((prev) => prev.map((p) => (p.id === actualizado.id ? { ...p, ...actualizado } : p)));
        setMensaje(`Se actualizó "${actualizado.nombre}".`);
      } else {
        // CREATE: el id nuevo es el número siguiente al más alto ("17", "18"...)
        const mayor = Math.max(0, ...productos.map((p) => Number(p.id)).filter(Number.isFinite));
        const creado = await crearProducto({ id: String(mayor + 1), ...producto, cupones: [] });
        if (!creado) {
          setError('Ya existe un producto con ese id. Probá de nuevo.');
          return;
        }
        setProductos((prev) => [...prev, creado]);
        setMensaje(`Se creó "${creado.nombre}".`);
      }
      limpiarFormulario();
    } catch {
      setError('No se pudo guardar. Revisá que hayas iniciado sesión como admin.');
    } finally {
      setGuardando(false);
    }
  };

  // DELETE
  const borrar = async (producto) => {
    setError(null);
    setMensaje(null);
    try {
      await eliminarProducto(producto.id);
      setProductos((prev) => prev.filter((p) => p.id !== producto.id));
      if (productoAEditar?.id === producto.id) limpiarFormulario();
      setMensaje(`Se eliminó "${producto.nombre}".`);
    } catch {
      setError('No se pudo eliminar el producto.');
    }
  };

  return (
    <div className="gestion">
      <FormularioProducto
        datos={datosForm}
        setDatos={setDatosForm}
        onSubmit={manejarEnvio}
        onCancelar={limpiarFormulario}
        editando={Boolean(productoAEditar)}
        guardando={guardando}
      />

      <div className="gestionListado">
        {error && <p className="mensajeError" role="alert">{error}</p>}
        {mensaje && <p className="mensajeOk" role="status">{mensaje}</p>}
        {cargando ? (
          <p>Cargando productos...</p>
        ) : (
          <ListadoProductos productos={productos} onEditar={empezarEdicion} onEliminar={borrar} />
        )}
      </div>
    </div>
  );
}

export default GestionProductos;
