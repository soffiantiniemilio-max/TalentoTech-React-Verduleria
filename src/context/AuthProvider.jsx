import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config.js';
import { AuthContext } from './AuthContext.jsx';

// Autenticación = ¿quién sos? (Firebase Auth)
// Autorización  = ¿qué podés hacer? (el campo "rol" en la colección "usuarios" de Firestore)
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);  // null = nadie logueado
  const [cargando, setCargando] = useState(true); // true hasta que Firebase responda

  useEffect(() => {
    // "Oyente" de Firebase: se ejecuta al cargar la app y cada vez que alguien entra o sale.
    const desuscribir = onAuthStateChanged(auth, async (usuarioFirebase) => {
      if (usuarioFirebase) {
        // Mientras buscamos el rol, avisamos que estamos "cargando": así la ruta protegida espera
        // y no rebota al login por un instante (el "pestañeo" que se veía al iniciar sesión).
        setCargando(true);
        // Buscamos su rol. Si no tiene documento en "usuarios", es un usuario común.
        let rol = 'usuario';
        try {
          const snap = await getDoc(doc(db, 'usuarios', usuarioFirebase.uid));
          if (snap.exists() && snap.data().rol === 'admin') rol = 'admin';
        } catch {
          // si no se puede leer el rol, queda como usuario común
        }
        // Guardamos solo lo que usamos (no todo el objeto de Firebase)
        setUsuario({ uid: usuarioFirebase.uid, email: usuarioFirebase.email, rol });
      } else {
        setUsuario(null);
      }
      setCargando(false);
    });

    return () => desuscribir(); // limpieza: dejamos de escuchar al desmontar
  }, []);

  // Devuelven la promesa: el formulario que las llama decide qué hacer si falla.
  const iniciarSesion = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const registrarse = (email, password) => createUserWithEmailAndPassword(auth, email, password);
  const cerrarSesion = () => signOut(auth);

  const valor = { usuario, cargando, iniciarSesion, registrarse, cerrarSesion };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
