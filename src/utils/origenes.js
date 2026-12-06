// Orígenes para el formulario de productos, agrupados.
// Si un producto viene de otro lado, el admin elige "Otro" y lo escribe.
export const ORIGENES = [
  {
    grupo: 'Argentina',
    opciones: [
      'Argentina',
      'Cinturón frutihortícola de La Plata',
      'Cinturón frutihortícola de Escobar',
      'Pampa húmeda',
      'Cuyo',
      'Patagonia',
    ],
  },
  {
    grupo: 'Exterior',
    opciones: ['Mercosur', 'Chile', 'Bolivia', 'Otro país de Sudamérica', 'Europa'],
  },
];

// Lista plana para saber si un origen guardado está en la lista o fue escrito a mano
export const LISTA_ORIGENES = ORIGENES.flatMap((g) => g.opciones);
