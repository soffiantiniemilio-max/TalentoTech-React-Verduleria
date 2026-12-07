import { useEffect, useState } from 'react';
import { CartContext } from './CartContext.jsx';
import { useAuth } from './AuthContext.jsx';
import { obtenerCatalogo } from '../services/productosServices.js';

// 3) El "cerebro" del carrito: guarda el estado y las funciones.
export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const { usuario } = useAuth();
  const logueado = Boolean(usuario);

  // Si alguien inicia o cierra sesión, recalculamos los precios de lo que ya está en el carrito:
  // las promos "solo para clientes registrados" dependen de la sesión.
  // (Sin esto, un producto agregado con descuento lo conservaba después de tocar "Salir".)
  useEffect(() => {
    obtenerCatalogo(logueado)
      .then((catalogo) => {
        const porId = Object.fromEntries(catalogo.map((p) => [p.id, p]));
        setCart((prev) =>
          prev.map((item) => {
            const actual = porId[item.id];
            // precio, descuento y motivo del catálogo actual; la cantidad, la que ya tenía
            return actual ? { ...actual, quantity: item.quantity } : item;
          }),
        );
      })
      .catch(() => {}); // si falla, el carrito queda como estaba
  }, [logueado]);

  // Agrega un producto. Si ya estaba, suma la cantidad (sin pasar el stock).
  const addToCart = (producto, cantidad) => {
    setCart((prev) => {
      const yaEsta = prev.find((item) => item.id === producto.id);
      if (yaEsta) {
        return prev.map((item) =>
          item.id === producto.id
            ? { ...item, quantity: Math.min(item.quantity + cantidad, producto.stock) }
            : item,
        );
      }
      return [...prev, { ...producto, quantity: cantidad }];
    });
  };

  // Saca un producto del carrito.
  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Vacía todo el carrito.
  const clearCart = () => setCart([]);

  // Cantidad total de unidades (el numerito del CartWidget).
  const getCartQuantity = () => cart.reduce((acc, item) => acc + item.quantity, 0);

  // Precio total del carrito.
  const getCartTotal = () => cart.reduce((acc, item) => acc + item.precio * item.quantity, 0);

  // Cuántas unidades de UN producto ya hay en el carrito.
  const getQuantityInCart = (id) => cart.find((item) => item.id === id)?.quantity ?? 0;

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, clearCart, getCartQuantity, getCartTotal, getQuantityInCart }}
    >
      {children}
    </CartContext.Provider>
  );
}
