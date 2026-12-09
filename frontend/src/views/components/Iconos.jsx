//req 14 iconos svg del sitio
export const IconoTijeras = ({ className = "" }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={`icono ${className}`}>
    <circle cx="12" cy="34" r="6" />
    <circle cx="12" cy="14" r="6" />
    <path d="M17 17l24 18M17 31L41 13" />
  </svg>
);
export const IconoNavaja = ({ className = "" }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={`icono ${className}`}>
    <path d="M6 30h22l14-10-4-4-14 6H8z" />
    <path d="M6 30v6h6" />
    <path d="M30 24l6 4" />
  </svg>
);
export const IconoReloj = ({ className = "" }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={`icono ${className}`}>
    <circle cx="24" cy="24" r="17" />
    <path d="M24 13v11l8 5" />
  </svg>
);
// estrella de 4 puntas (para los cortes modernos)
export const IconoBrillo = ({ className = "" }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={`icono ${className}`}>
    <path d="M24 5l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" />
  </svg>
);
export const IconoCalendario = ({ className = "" }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={`icono ${className}`}>
    <rect x="7" y="10" width="34" height="31" rx="2" />
    <path d="M7 20h34M16 5v9M32 5v9M17 30l5 5 9-9" />
  </svg>
);
export const IconoWhatsApp = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <path d="M16 3.500A12.500 12.500 0 0 0 5.200 22.300L3.500 28.500l6.400-1.700A12.500 12.500 0 1 0 16 3.500z" />
    <path
      fill="#25d366"
      d="M12.200 10c-.6 0-1.300.7-1.300 1.800 0 3.800 3.800 7.700 7.600 7.700 1.100 0 1.800-.7 1.800-1.300l-2.200-1.600-1.300.9a6.500 6.500 0 0 1-3.300-3.300l.9-1.300z"
    />
  </svg>
);
