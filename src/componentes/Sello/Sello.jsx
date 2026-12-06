import { colorSello } from '../../utils/promociones.js';
import styles from './Sello.module.css';

// Ángulos de los "brazos" de la mancha (en grados) y su largo
const BRAZOS = [0, 40, 85, 130, 175, 220, 265, 310].map((angulo, i) => ({ angulo, largo: i % 2 ? 34 : 40 }));

// Sello de descuento con forma de mancha. Recibe el % y un tamaño (en px).
function Sello({ descuento, tamano = 64 }) {
  const color = colorSello(descuento);
  const texto = descuento >= 20 ? '#ffffff' : '#3a1d00'; // texto claro sobre rojo, oscuro sobre amarillo/naranja

  return (
    <span className={styles.sello} style={{ width: tamano, height: tamano }} aria-label={`${descuento}% de descuento`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g fill={color}>
          <circle cx="50" cy="50" r="27" />
          {/* cada brazo es un rectángulo redondeado que sale del centro, con una gota en la punta */}
          {BRAZOS.map(({ angulo, largo }) => (
            <g key={angulo} transform={`rotate(${angulo} 50 50)`}>
              <rect x="44" y={50 - largo} width="12" height={largo} rx="6" />
              <circle cx="50" cy={50 - largo} r="7.5" />
            </g>
          ))}
          <circle cx="86" cy="22" r="3.5" />
          <circle cx="14" cy="80" r="3" />
        </g>
        <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill={texto} className={styles.texto}>
          -{descuento}%
        </text>
      </svg>
    </span>
  );
}

export default Sello;
