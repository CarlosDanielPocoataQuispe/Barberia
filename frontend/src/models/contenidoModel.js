//req 3 textos e imagenes del sitio (vienen de la base de datos)
import { api, datos } from "../api/cliente";

export const leerContenido = () => datos(api.get("/contenido"));
export const leerContenidoEditable = () => datos(api.get("/contenido/editable"));
export const guardarContenido = (valores) => datos(api.put("/contenido", valores));
export const subirImagen = (archivo) => {
  const formulario = new FormData();
  formulario.append("archivo", archivo);
  return datos(api.post("/archivos", formulario));
};
