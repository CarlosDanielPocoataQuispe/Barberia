//req 10 captcha: la imagen la crea el backend y el backend revisa la respuesta
import { useCallback, useEffect, useState } from "react";
import { pedirCaptcha } from "../../models/authModel";

export default function Captcha({ onId, reinicio = 0 }) {
  const [imagen, setImagen] = useState("");
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const captcha = await pedirCaptcha();
      setImagen(captcha.imagen);
      onId(captcha.id);
      setError(false);
    } catch {
      setError(true);
    }
  }, [onId]);

  useEffect(() => {
    cargar();
  }, [cargar, reinicio]);

  return (
    <div className="captcha">
      {error ? (
        <small>No se pudo cargar el captcha</small>
      ) : (
        <img src={imagen} alt="Código captcha" width="160" height="48" />
      )}
      <button type="button" className="btn chico" onClick={cargar} aria-label="Nuevo código">
        ↻
      </button>
    </div>
  );
}
