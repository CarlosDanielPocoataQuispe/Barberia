//req 3 textos e imagenes del sitio: se piden una vez al backend y se comparten en todas las paginas
import { createContext, useContext, useEffect, useState } from "react";
import { leerContenido } from "../models/contenidoModel";

const Contexto = createContext({ c: {}, recargar: () => {} });
export const useContenido = () => useContext(Contexto);

export function ContenidoProvider({ children }) {
  const [c, setC] = useState({});
  const [error, setError] = useState(false);

  const recargar = async () => {
    try {
      setC(await leerContenido());
      setError(false);
    } catch {
      setError(true);
    }
  };
  useEffect(() => {
    recargar();
  }, []);

  // si el backend esta apagado se avisa (no se inventan datos)
  if (error && Object.keys(c).length === 0) {
    return (
      <div style={{ padding: "3rem", textAlign: "center", color: "#f4f1ea" }}>
        <h2>No se pudo conectar con el servidor</h2>
        <p>Enciende el backend (npm run start:dev) y la base de datos en XAMPP, luego recarga la página.</p>
        <button className="btn primario" onClick={recargar}>
          Reintentar
        </button>
      </div>
    );
  }
  return <Contexto.Provider value={{ c, recargar }}>{children}</Contexto.Provider>;
}
