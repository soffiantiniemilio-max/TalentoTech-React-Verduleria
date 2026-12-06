import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config.js';

// READ: integrantes del equipo (para el Footer y la página Nosotros)
export const obtenerEquipo = async () => {
  const snapshot = await getDocs(collection(db, 'equipo'));
  return snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => Number(a.id) - Number(b.id));
};
