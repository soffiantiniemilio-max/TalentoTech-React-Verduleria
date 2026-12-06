// Firebase devuelve códigos en inglés: los traducimos a mensajes claros.
const MENSAJES = {
  'auth/invalid-credential': 'Email o contraseña incorrectos.',
  'auth/invalid-email': 'El email no tiene un formato válido.',
  'auth/email-already-in-use': 'Ese email ya está registrado. Probá iniciar sesión.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos y probá de nuevo.',
  'auth/network-request-failed': 'No hay conexión. Revisá tu internet.',
};

export const mensajeDeError = (codigo) => MENSAJES[codigo] ?? 'Ocurrió un error. Intentá de nuevo.';
