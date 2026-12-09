//req 3 horarios, bloqueos y estado del local
import { api, datos } from "../api/cliente";

export const leerHorarios = () => datos(api.get("/horarios"));
export const guardarHorarios = (cuerpo) => datos(api.put("/horarios", cuerpo));
export const leerEstadoLocal = () => datos(api.get("/horarios/estado"));
export const horasDisponibles = (fecha, ignorar = 0) =>
  datos(api.get("/horarios/disponibles", { params: { fecha, ignorar } }));
export const listarBloqueos = () => datos(api.get("/horarios/bloqueos"));
export const crearBloqueo = (cuerpo) => datos(api.post("/horarios/bloqueos", cuerpo));
export const quitarBloqueo = (id) => datos(api.delete(`/horarios/bloqueos/${id}`));
