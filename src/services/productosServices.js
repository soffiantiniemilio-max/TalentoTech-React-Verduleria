import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase/config.js';
import { obtenerCupones } from './cuponesServices.js';
import { aplicarPromociones } from '../utils/promociones.js';

// Capa de servicios: los componentes NO hablan con Firestore directo, llaman a estas funciones.
const productosRef = collection(db, 'productos');

// Firestore guarda el id aparte de los datos: lo juntamos en un solo objeto.
const aProducto = (snap) => ({ id: snap.id, ...snap.data() });

// READ: todos los productos, ordenados por id numérico (1, 2, ... 10, no "1", "10", "2")
export const obtenerProductos = async () => {
  const snapshot = await getDocs(productosRef);
  return snapshot.docs.map(aProducto).sort((a, b) => Number(a.id) - Number(b.id));
};

// READ: un producto por id. Devuelve null si no existe.
export const obtenerProducto = async (id) => {
  const snap = await getDoc(doc(db, 'productos', id));
  return snap.exists() ? aProducto(snap) : null;
};

// CREATE: con id propio. Si ese id ya existe, devuelve null para avisar.
export const crearProducto = async ({ id, ...datos }) => {
  const idLimpio = String(id).trim();
  const ref = doc(db, 'productos', idLimpio);
  if ((await getDoc(ref)).exists()) return null;
  await setDoc(ref, datos);
  return { id: idLimpio, ...datos };
};

// UPDATE: cambia solo los campos que le pasamos.
export const actualizarProducto = async (id, datos) => {
  await updateDoc(doc(db, 'productos', id), datos);
  return { id, ...datos };
};

// DELETE
export const eliminarProducto = (id) => deleteDoc(doc(db, 'productos', id));

// ---------- Para la tienda (con promociones aplicadas) ----------
// El CRUD del admin (arriba) trabaja con el precio de lista; estas dos, con el precio rebajado.

// Promise.all: pide productos y promociones al mismo tiempo y espera a las dos
// logueado: si el cliente inició sesión (algunas promos son solo para registrados)
export const obtenerCatalogo = async (logueado) => {
  const [productos, cupones] = await Promise.all([obtenerProductos(), obtenerCupones()]);
  return aplicarPromociones(productos, cupones, logueado);
};

export const obtenerProductoDelCatalogo = async (id, logueado) => {
  const [producto, cupones] = await Promise.all([obtenerProducto(id), obtenerCupones()]);
  return producto ? aplicarPromociones([producto], cupones, logueado)[0] : null;
};
