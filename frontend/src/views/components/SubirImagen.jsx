//req 3 campo para subir una foto al backend. devuelve la direccion con oncambio
import { useState } from "react";
import { urlImagen, mensajeError } from "../../api/cliente";
import { subirImagen } from "../../models/contenidoModel";

export default function SubirImagen({ valor, onCambio, etiqueta = "Imagen" }) {
  const [error, setError] = useState("");
  const [subiendo, setSubiendo] = useState(false);

  async function elegir(e) {
    const archivo = e.target.files[0];
    if (!archivo) return;
    setSubiendo(true);
    try {
      const respuesta = await subirImagen(archivo);
      onCambio(respuesta.url);
      setError("");
    } catch (fallo) {
      setError(mensajeError(fallo));
    }
    setSubiendo(false);
  }

  return (
    <div className="campo subir">
      <label>{etiqueta}</label>
      {valor && <img src={urlImagen(valor)} alt="Vista previa" className="subir-vista" />}
      <input type="file" accept="image/*" onChange={elegir} />
      {subiendo && <small>Subiendo...</small>}
      {error && <div className="error">{error}</div>}
    </div>
  );
}
