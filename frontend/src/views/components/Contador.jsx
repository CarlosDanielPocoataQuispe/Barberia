//req 14 numero que sube de 0 hasta su valor cuando aparece en pantalla
import { useEffect, useRef, useState } from "react";

export default function Contador({ valor, prefijo = "", sufijo = "" }) {
  const [numero, setNumero] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const pideMenosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (pideMenosMovimiento) {
      setNumero(valor);
      return;
    }
    let activo = true;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        const inicio = performance.now();
        const duracion = 1600; // milisegundos
        function paso(ahora) {
          const avance = Math.min((ahora - inicio) / duracion, 1);
          setNumero(Math.round(valor * avance));
          if (avance < 1 && activo) requestAnimationFrame(paso);
        }
        requestAnimationFrame(paso);
      },
      { threshold: 0.5 },
    );
    observador.observe(ref.current);
    return () => {
      activo = false;
      observador.disconnect();
    };
  }, [valor]);

  return (
    <b ref={ref}>
      {prefijo}
      {numero}
      {sufijo}
    </b>
  );
}
