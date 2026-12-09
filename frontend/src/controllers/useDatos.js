//req 4 hook para pedir datos al backend y volver a pedirlos cuando se necesite
import { useCallback, useEffect, useState } from "react";
import { mensajeError } from "../api/cliente";

export function useDatos(cargar, dependencias = []) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recargar = useCallback(async () => {
    try {
      setDatos(await cargar());
      setError("");
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, dependencias);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { datos, error, cargando, recargar };
}
