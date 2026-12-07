# Verdulería del Barrio 🥬

Proyecto final del curso **React JS – Talento Tech** (comisión 26243).
Tienda online de una verdulería de Pilar, con una sección de **delicatessen de Cuyo y la Patagonia**, catálogo en **Firebase/Firestore**, login de usuarios y un **panel de administración** para el dueño.

- **Sitio publicado:** https://talento-tech-react-verduleria.vercel.app
- **Usuario administrador de prueba:** se entrega por el Aula Virtual (no se publica en el repositorio).

## Funcionalidades

| Requerimiento | Cómo está resuelto | Dónde |
|---|---|---|
| **CRUD de productos** con Firestore | Crear, leer, editar y eliminar desde el panel admin, con validaciones (precio > 0, stock entero ≥ 0, campos obligatorios) | `paginas/admin/GestionProductos.jsx`, `componentes/FormularioProducto`, `componentes/ListadoProductos`, `services/productosServices.js` |
| **Cupones** (crear y eliminar) | Promociones de ocasión con código, motivo, % y fechas (dd/mm/aaaa). Se asignan a productos y se aplican solas mientras están vigentes | `paginas/admin/GestionCupones.jsx`, `services/cuponesServices.js`, `utils/promociones.js` |
| **Equipo desde Firestore** | Página Nosotros y Footer leen la colección `equipo` | `paginas/Nosotros.jsx`, `services/equipoServices.js` |
| **Carrito** | Context API: agregar desde el detalle (con tope de stock), quitar, vaciar, total y ahorro por promociones | `context/CartContext.jsx` + `CartProvider.jsx`, `componentes/Cart` |
| **Autenticación** | Login y registro con Firebase Auth, estado global con `AuthContext`, roles en la colección `usuarios` | `context/AuthContext.jsx` + `AuthProvider.jsx`, `paginas/Login.jsx`, `paginas/Registro.jsx` |
| **Rutas protegidas** | `/admin` solo para el rol `admin`: sin sesión va a `/login`, sin permiso va al inicio | `componentes/RutaProtegida`, `App.jsx` |
| **Diseño responsivo** | `flex` + `flex-wrap` y `grid` con `auto-fill`: las tarjetas y formularios se acomodan en pantallas chicas. En el celular (`@media` hasta 600 px) el catálogo se ve en miniaturas de a 2 por fila, el encabezado no queda fijo y un botón "Ver más" muestra los productos de a 8 | `*.module.css`, `index.css`, `componentes/ItemListContainer` |

### Cómo funcionan las promociones

1. En **Admin → Promociones** se crea una promo: código (`NAVIDAD15`), motivo ("Navidad"), descuento (15 %) y fechas.
2. Con **"Elegir productos"** se tildan los productos a los que se aplica.
3. Mientras la promo está vigente, el cliente ve un **sello** con el descuento (amarillo hasta 14 %, naranja de 15 a 19 %, rojo desde 20 %) y el precio tachado. Fuera de fecha, el precio vuelve solo a la normalidad.
4. Un producto puede tener **varias promos**: si coinciden, **no se suman**, se aplica la de **mayor descuento**.
5. Una promo puede ser **solo para clientes registrados**: el descuento se aplica únicamente si el cliente inició sesión. A quien no inició sesión se le muestra una invitación ("🔒 -10 % para clientes registrados · Registrate").

> **Importante para la corrección: las promociones vencen.** Cada promo tiene fecha de inicio y de fin, y fuera de ese período deja de aplicarse sola (es parte del funcionamiento). Las promos cargadas al momento de la entrega pueden haber vencido cuando se revise el proyecto, y en ese caso no se ven sellos de descuento en la tienda. Para comprobar el funcionamiento: entrar como admin → **Promociones** → crear una promo con fechas que incluyan el día de hoy → **"Elegir productos"** y tildar algunos → volver a **Productos**: aparecen el sello y el precio tachado. Esa misma promo se puede eliminar después.

## Seguridad

- Las claves de Firebase están en `.env` (no se sube). `.env.example` muestra qué variables hacen falta.
- **Reglas de Firestore** (`firestore.rules`): cualquiera puede **leer** productos, equipo y promociones; solo un usuario con `rol: "admin"` en la colección `usuarios` puede **escribir**. Nadie puede asignarse el rol desde la app.
- Ocultar el link "Admin" y la ruta protegida son la parte visual; la protección real son las reglas de Firestore.

## Cómo correrlo en tu compu

```bash
npm install
cp .env.example .env     # completar con los datos de la app web de Firebase
npm run dev              # http://localhost:5173
```

Para cargar los datos iniciales (16 productos, equipo y rol admin) en un proyecto de Firebase nuevo: `npm run seed`. Requiere reglas que permitan escribir mientras corre, y el UID del admin en `scripts/seed.js`.

## Estructura

```
src/
  firebase/config.js     ← conexión a Firebase (lee el .env)
  services/              ← funciones que hablan con Firestore (productos, cupones, equipo)
  context/               ← carrito y autenticación (Context API)
  componentes/           ← Header, Footer, Item, ItemDetail, Cart, Sello, RutaProtegida...
  paginas/               ← Inicio, Productos, Nosotros, Login, Registro, NotFound
  paginas/admin/         ← Panel, GestionProductos, GestionCupones
  utils/                 ← formato de precios, promociones, orígenes, errores de login
scripts/seed.js          ← carga inicial de datos
firestore.rules          ← reglas de seguridad de la base
```

**Tecnologías:** React 19, Vite, React Router, Firebase (Firestore + Authentication), CSS Modules, Vercel.

## Mejoras futuras

Ideas que quedaron fuera del alcance de esta entrega:

- **Temporadas automáticas que se repiten cada año.** Por ejemplo, "Navidad" del 1/12 al 7/1, con su lista de productos (frutas para la ensalada navideña, sidra, frutos secos), colores y cartel propios; después Carnaval y la semana del 25 de Mayo (productos para el locro). Hay que contemplar períodos que cruzan de un año al siguiente.
- **Prioridad configurable entre promociones.** Hoy gana la de mayor descuento; se podría agregar un campo `prioridad` para decidir cuál se aplica.
- **Descuentos sobre el total de la compra** (además de los de producto), con reglas de acumulación: por ejemplo, que se sumen solo si la compra supera un monto.
- **Cupón de cliente fiel de un solo uso.** Generado al confirmar una compra mayor a cierto monto, atado al usuario y que se invalida al usarse. Para que no se pueda falsificar, lo tiene que generar y validar un **servidor** (por ejemplo, Cloud Functions), no el navegador.
- **Guardar los pedidos** en Firestore (hoy "Confirmar pedido" es una simulación) y el carrito en `localStorage` para que no se pierda al recargar.
- **Subida de imágenes** desde el panel (hoy se carga la ruta o URL de la foto).
- **Catálogo grande (cientos o miles de productos).** Para el cliente: buscador en tiempo real, más categorías y subcategorías, filtros combinables (en oferta, origen, rango de precio) y orden por precio o nombre. Para el rendimiento: hoy el botón "Ver más" descarga todo y recorta en el navegador; con miles de productos habría que paginar en la base (`limit` y `startAfter` de Firestore) y cargar la tanda siguiente al llegar al final (scroll infinito).
- **Carga masiva de productos** desde una planilla (Excel/CSV), con la misma idea que `scripts/seed.js`, en vez de cargarlos uno por uno.
- **Asistente de compra con IA.** Un chat donde el cliente pide, por ejemplo, "lo necesario para un locro para 10" y el asistente propone productos del catálogo. Condiciones: la IA consulta los precios, el stock y las promos reales de Firestore (no los inventa), solo propone y el cliente confirma antes de agregar al carrito, y la clave de la API de IA va en un servidor (por ejemplo, una función de Vercel), nunca en el código de React.

## Créditos de imágenes

Todas las fotos son de [Pexels](https://www.pexels.com) y se usan bajo la [licencia de Pexels](https://www.pexels.com/license/) (uso libre, sin atribución obligatoria).

| Producto | Archivo | Foto original |
|---|---|---|
| Tomate perita | `tomate.jpg` | https://www.pexels.com/photo/10112127/ |
| Papa | `papa.jpg` | https://www.pexels.com/photo/10899606/ |
| Cebolla | `cebolla.jpg` | https://www.pexels.com/photo/6316541/ |
| Zanahoria | `zanahoria.jpg` | https://www.pexels.com/photo/16812115/ |
| Lechuga criolla | `lechuga.jpg` | https://www.pexels.com/photo/28524414/ |
| Zapallito redondo | `zapallito.jpg` | https://www.pexels.com/photo/7511818/ |
| Frutilla | `frutilla.jpg` | https://www.pexels.com/photo/18018686/ |
| Banana | `banana.jpg` | https://www.pexels.com/photo/4399936/ |
| Manzana roja | `manzana.jpg` | https://www.pexels.com/photo/12955951/ |
| Limón | `limon.jpg` | https://www.pexels.com/photo/1414122/ |
| Portada (Inicio) | `cajon-verduras.jpg` | https://www.pexels.com/photo/1691180/ |
| Aceite de oliva | `aceite-oliva.jpg` | https://www.pexels.com/photo/25745504/ |
| Aceitunas verdes | `aceitunas.jpg` | https://www.pexels.com/photo/13922328/ |
| Pasas de uva | `pasas.jpg` | https://www.pexels.com/photo/12945019/ |
| Dulce de rosa mosqueta | `rosa-mosqueta.jpg` | https://www.pexels.com/photo/7586251/ |
| Dulce de calafate | `calafate.jpg` | https://www.pexels.com/photo/14218061/ |
| Hongos de pino | `hongos.jpg` | https://www.pexels.com/photo/7717477/ |
