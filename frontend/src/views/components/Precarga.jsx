//req 14 pantalla de carga con tijeras, se muestra una sola vez por visita
import { useEffect, useState } from "react";
import { IconoTijeras } from "./Iconos";

export default function Precarga() {
  // solo si no se mostro antes en esta visita y la persona no pidio menos movimiento
  const [visible, setVisible] = useState(() => {
    const pideMenosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return !pideMenosMovimiento && !sessionStorage.getItem("sgb-precarga");
  });
  const [saliendo, setSaliendo] = useState(false);

  useEffect(() => {
    if (!visible) return;
    sessionStorage.setItem("sgb-precarga", "si");
    const salir = setTimeout(() => setSaliendo(true), 800);
    const quitar = setTimeout(() => setVisible(false), 1400);
    return () => {
      clearTimeout(salir);
      clearTimeout(quitar);
    };
  }, [visible]);

  if (!visible) return null;
  return (
    <div className={`precarga ${saliendo ? "sale" : ""}`} aria-hidden="true">
      <IconoTijeras />
      <p>Carlitos Barbería</p>
    </div>
  );
}
