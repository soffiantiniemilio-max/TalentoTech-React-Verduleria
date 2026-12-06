import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase/config.js';

// Cada promoción usa su CÓDIGO como id del documento (ej. "NAVIDAD15").
// Datos: { motivo: "Navidad", descuento: 15, desde: "2026-12-20", hasta: "2026-12-26" }

// READ
export const obtenerCupones = async () => {
  const snapshot = await getDocs(collection(db, 'cupones'));
  return snapshot.docs.map((d) => ({ codigo: d.id, ...d.data() }));
};

// CREATE: devuelve null si el código ya existe
export const crearCupon = async ({ codigo, ...datos }) => {
  const ref = doc(db, 'cupones', codigo);
  if ((await getDoc(ref)).exists()) return null;
  await setDoc(ref, datos);
  return { codigo, ...datos };
};

// UPDATE: cambiar algún dato (ej. si es solo para clientes registrados)
export const actualizarCupon = (codigo, datos) => updateDoc(doc(db, 'cupones', codigo), datos);

// DELETE
export const eliminarCupon = (codigo) => deleteDoc(doc(db, 'cupones', codigo));
