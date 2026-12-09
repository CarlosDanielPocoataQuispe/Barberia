//req 3 promociones (eliminacion logica en el backend)
import { api, datos } from "../api/cliente";

export const promocionesVigentes = () => datos(api.get("/promociones"));
export const leerPromocion = (id) => datos(api.get(`/promociones/${id}`));
export const todasPromociones = () => datos(api.get("/promociones/todas"));
export const crearPromocion = (cuerpo) => datos(api.post("/promociones", cuerpo));
export const editarPromocion = (id, cuerpo) => datos(api.patch(`/promociones/${id}`, cuerpo));
export const pausarPromocion = (id, activa) => datos(api.patch(`/promociones/${id}/pausar`, { activa }));
export const borrarPromocion = (id) => datos(api.delete(`/promociones/${id}`));
