//req 3 galeria de fotos reales
import { api, datos } from "../api/cliente";

export const listarGaleria = () => datos(api.get("/galeria"));
export const listarTodaGaleria = () => datos(api.get("/galeria/todas"));
export const crearFoto = (cuerpo) => datos(api.post("/galeria", cuerpo));
export const editarFoto = (id, cuerpo) => datos(api.patch(`/galeria/${id}`, cuerpo));
export const borrarFoto = (id) => datos(api.delete(`/galeria/${id}`));
