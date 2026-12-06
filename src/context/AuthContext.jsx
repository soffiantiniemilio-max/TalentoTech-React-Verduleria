import { createContext, useContext } from 'react';

// Mismo patrón que el carrito: la "caja" + un hook para leerla.
// El componente que la llena está en AuthProvider.jsx (regla de ESLint de Vite).
export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
};
