//req 3 texto que se actualiza cada minuto: "termina en 3 d 4 h 12 min"
import { useEffect, useState } from "react";
import { tiempoRestante } from "../../controllers/formato";

export default function CuentaRegresiva({ fechaFin }) {
  const [texto, setTexto] = useState(() => tiempoRestante(fechaFin));

  useEffect(() => {
    const reloj = setInterval(() => setTexto(tiempoRestante(fechaFin)), 60000);
    return () => clearInterval(reloj);
  }, [fechaFin]);

  return <span className="cuenta-regresiva">{texto}</span>;
}
