//req 4 hook para ejecutar una accion del backend y mostrar si salio bien o mal
import { useState } from "react";
import { mensajeError } from "../api/cliente";

export function useAccion(recargar) {
  const [mensaje, setMensaje] = useState(null);

  async function ejecutar(accion, textoOk = "Listo") {
    try {
      const respuesta = await accion();
      setMensaje({ tipo: "ok", texto: respuesta?.mensaje || textoOk });
      if (recargar) await recargar();
      return respuesta;
    } catch (fallo) {
      setMensaje({ tipo: "error", texto: mensajeError(fallo) });
      return null;
    }
  }
  return { mensaje, ejecutar, ponerMensaje: setMensaje };
}
