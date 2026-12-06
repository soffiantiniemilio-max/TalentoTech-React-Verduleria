/* global process */ // este script corre en Node (no en el navegador), donde "process" existe
// Carga inicial de datos en Firestore (se corre UNA vez, o para restaurar los datos).
// Uso: node --env-file=.env scripts/seed.js
import { readFileSync } from 'node:fs';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const app = initializeApp({
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
});
const db = getFirestore(app);

const leer = (ruta) => JSON.parse(readFileSync(ruta, 'utf-8'));
const productos = leer('public/data/productos.json');
const equipo = leer('public/data/equipo.json');

// UID del usuario admin (copiado de Authentication > Usuarios)
const UID_ADMIN = 'PEGAR_AQUI_EL_UID_DEL_ADMIN';

// setDoc con id propio ("1", "2"...) en vez de addDoc: así las URLs /producto/1 siguen funcionando
for (const { id, destacado, ...datos } of productos) {
  await setDoc(doc(db, 'productos', String(id)), { ...datos, oferta: destacado });
}
for (const { id, ...datos } of equipo) {
  await setDoc(doc(db, 'equipo', String(id)), datos);
}
await setDoc(doc(db, 'usuarios', UID_ADMIN), { rol: 'admin' });

console.log(`Listo: ${productos.length} productos, ${equipo.length} del equipo y el rol admin.`);
process.exit(0);
