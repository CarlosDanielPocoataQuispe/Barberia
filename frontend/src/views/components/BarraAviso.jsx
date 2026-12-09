//req 14 barra superior con el estado del local (abierto o cerrado), viene del backend
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useContenido } from "../../controllers/ContenidoContext";
import { leerEstadoLocal } from "../../models/horarioModel";

export default function BarraAviso() {
  const { c } = useContenido();
  const [estado, setEstado] = useState(null);
  const { pathname } = useLocation();

  // se actualiza al cambiar de pagina y cada minuto
  useEffect(() => {
    const pedir = () =>
      leerEstadoLocal()
        .then(setEstado)
        .catch(() => setEstado(null));
    pedir();
    const reloj = setInterval(pedir, 60000);
    return () => clearInterval(reloj);
  }, [pathname]);

  if (!estado) return <div className="barra-aviso">{c.direccion}</div>;
  return (
    <div className="barra-aviso">
      <span className={`punto-estado ${estado.abierto ? "abierto" : ""}`} />
      <b>{estado.texto}</b>
      <span className="barra-aviso-extra"> · {c.direccion} · Reservas en línea las 24 h</span>
    </div>
  );
}
