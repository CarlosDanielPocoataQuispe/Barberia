//req 3 al iniciar sesion un cliente ve un aviso de su fidelidad (premios, recomendado, pagos por verificar)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth, ROLES } from "../../controllers/AuthContext";
import { useContenido } from "../../controllers/ContenidoContext";
import { moneda } from "../../controllers/formato";
import { miAviso } from "../../models/fidelidadModel";

export default function AvisoFidelidad() {
  const { usuario, tieneRol } = useAuth();
  const { c } = useContenido();
  const [aviso, setAviso] = useState(null);

  // se pide una sola vez por sesion
  useEffect(() => {
    if (!tieneRol(ROLES.CLIENTE) || sessionStorage.getItem("aviso-fidelidad")) {
      setAviso(null);
      return;
    }
    miAviso()
      .then((datos) => setAviso(datos.activo ? datos : null))
      .catch(() => setAviso(null));
  }, [usuario]);

  function cerrar() {
    sessionStorage.setItem("aviso-fidelidad", "visto");
    setAviso(null);
  }

  if (!aviso) return null;
  return (
    <div className="aviso-fidelidad" role="status">
      <div className="contenedor">
        <div>
          {aviso.premios_disponibles > 0 ? (
            <span>
              Tienes <b>{aviso.premios_disponibles}</b> premio(s) de fidelidad disponible(s), con un crédito
              de {moneda(c)} {aviso.credito}.
              {aviso.recomendado && (
                <>
                  {" "}
                  Servicio recomendado para canjear: <b>{aviso.recomendado.nombre}</b> ({moneda(c)}{" "}
                  {aviso.recomendado.precio}).
                </>
              )}
            </span>
          ) : (
            <span>Te faltan {aviso.faltan} visita(s) para tu próximo premio de fidelidad.</span>
          )}
          {aviso.por_vencer > 0 && <span> {aviso.por_vencer} premio(s) vence(n) en menos de 30 días.</span>}
          {aviso.por_confirmar > 0 && (
            <span>
              {" "}
              Tienes {aviso.por_confirmar} atención(es) por confirmar en{" "}
              <Link to="/mis-reservas">Mis citas</Link>.
            </span>
          )}
          {aviso.pagos_pendientes > 0 && (
            <span> {aviso.pagos_pendientes} pago(s) esperan la verificación de la barbería.</span>
          )}
        </div>
        <div className="fila-botones">
          <Link to="/fidelidad" className="btn chico">
            Ver mi fidelidad
          </Link>
          <button className="btn chico" onClick={cerrar}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
