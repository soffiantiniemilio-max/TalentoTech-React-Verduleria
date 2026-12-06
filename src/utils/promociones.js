// Promociones de ocasión (Navidad, 9 de Julio, partido de la Selección...).
// Cada promoción es un documento de la colección "cupones":
//   { motivo, descuento, desde, hasta, soloRegistrados }
// soloRegistrados = true → el descuento se aplica solo a clientes que iniciaron sesión.

// Fecha de hoy como texto "2026-12-24": así se puede comparar directo con desde/hasta
export const hoy = () => new Date().toLocaleDateString('en-CA');

// ¿La promoción corre hoy?
export const estaVigente = (cupon, fecha = hoy()) =>
  Boolean(cupon) && cupon.desde <= fecha && fecha <= cupon.hasta;

// Un producto puede tener VARIAS promociones (campo "cupones": ["NAVIDAD", "VAMOSARG20"]).
// Los productos viejos tenían una sola en "cupon": la convertimos a lista.
export const codigosDe = (producto) => producto.cupones ?? (producto.cupon ? [producto.cupon] : []);

// La de mayor descuento de una lista (o null si está vacía)
const laMayor = (lista) =>
  lista.length === 0 ? null : lista.reduce((mayor, c) => (c.descuento > mayor.descuento ? c : mayor));

// Devuelve los productos con el precio ya rebajado si tienen una promoción vigente.
// Si tiene varias vigentes, NO se suman: gana la de MAYOR descuento.
// "logueado" indica si el cliente inició sesión (para las promos solo para registrados).
// Guardamos el precio de lista en "precioOriginal" para mostrarlo tachado.
export const aplicarPromociones = (productos, cupones, logueado = false) => {
  const porCodigo = Object.fromEntries(cupones.map((c) => [c.codigo, c]));
  return productos.map((p) => {
    const vigentes = codigosDe(p)
      .map((codigo) => porCodigo[codigo])   // código → promoción completa
      .filter((c) => estaVigente(c));       // solo las que corren hoy

    // Las que este cliente puede usar: las abiertas a todos, y las de registrados solo si inició sesión
    const cupon = laMayor(vigentes.filter((c) => !c.soloRegistrados || logueado));

    // Si NO inició sesión y hay una promo para registrados mejor que la suya, se la mostramos como invitación
    const paraRegistrados = logueado ? null : laMayor(vigentes.filter((c) => c.soloRegistrados));
    const invitacion =
      paraRegistrados && paraRegistrados.descuento > (cupon?.descuento ?? 0) ? paraRegistrados.descuento : null;

    if (!cupon) return invitacion ? { ...p, invitacion } : p;
    return {
      ...p,
      invitacion,
      precioOriginal: p.precio,
      precio: Math.round(p.precio * (1 - cupon.descuento / 100)), // ej. 2200 * 0.85 = 1870
      descuento: cupon.descuento,
      motivo: cupon.motivo,
    };
  });
};

// Color del sello según el descuento
export const colorSello = (descuento) => {
  if (descuento >= 20) return '#e8233f'; // rojo
  if (descuento >= 15) return '#f58a07'; // naranja
  return '#f5c400';                      // amarillo
};

// "2026-12-24" → "24/12/2026" (formato argentino)
export const fechaArgentina = (texto) => texto.split('-').reverse().join('/');

// "24/12/2026" → "2026-12-24" (formato para guardar y comparar). Devuelve null si la fecha no existe.
export const fechaAGuardar = (texto) => {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());
  if (!partes) return null;
  const [, dia, mes, anio] = partes;
  const fecha = new Date(Number(anio), Number(mes) - 1, Number(dia));
  // si el día no existe (ej. 31/02), JavaScript "se pasa" al mes siguiente: lo detectamos
  if (fecha.getDate() !== Number(dia) || fecha.getMonth() !== Number(mes) - 1) return null;
  return `${anio}-${mes}-${dia}`;
};

// Mientras escribe, agrega las barras solo: "24122026" → "24/12/2026"
export const formatearMientrasEscribe = (texto) => {
  const numeros = texto.replace(/\D/g, '').slice(0, 8);
  if (numeros.length <= 2) return numeros;
  if (numeros.length <= 4) return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
  return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
};
