//req 3 comentarios (el dueño elige cuales se ven)
import { api, datos } from "../api/cliente";

export const comentariosPublicos = () => datos(api.get("/comentarios"));
export const todosComentarios = () => datos(api.get("/comentarios/todos"));
export const crearComentario = (texto) => datos(api.post("/comentarios", { texto }));
export const mostrarComentario = (id, visible) => datos(api.patch(`/comentarios/${id}/visible`, { visible }));
export const borrarComentario = (id) => datos(api.delete(`/comentarios/${id}`));
