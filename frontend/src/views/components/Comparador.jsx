//req 14 comparador de dos fotos: se arrastra la barra para ver una u otra
import { useState } from "react";

export default function Comparador({ izquierda, derecha }) {
  const [valor, setValor] = useState(50); // porcentaje que se ve de la foto izquierda

  return (
    <div className="comparador">
      <img src={derecha.src} alt={derecha.etiqueta} />
      {/* la foto de arriba se recorta segun la posicion de la barra */}
      <img
        src={izquierda.src}
        alt={izquierda.etiqueta}
        style={{ clipPath: `inset(0 ${100 - valor}% 0 0)` }}
      />
      <span className="comparador-etiqueta izq">{izquierda.etiqueta}</span>
      <span className="comparador-etiqueta der">{derecha.etiqueta}</span>
      <div className="comparador-linea" style={{ left: `${valor}%` }}>
        <span>↔</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={valor}
        onChange={(e) => setValor(Number(e.target.value))}
        aria-label="Arrastra para comparar las dos fotos"
      />
    </div>
  );
}
