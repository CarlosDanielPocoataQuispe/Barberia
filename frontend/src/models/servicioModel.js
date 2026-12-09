//req 3 servicios y categorias (eliminacion logica en el backend)
import { api, datos } from "../api/cliente";

export const listarServicios = () => datos(api.get("/servicios"));
export const listarTodosServicios = () => datos(api.get("/servicios/todos"));
export const crearServicio = (cuerpo) => datos(api.post("/servicios", cuerpo));
export const editarServicio = (id, cuerpo) => datos(api.patch(`/servicios/${id}`, cuerpo));
export const borrarServicio = (id) => datos(api.delete(`/servicios/${id}`));

export const listarCategorias = () => datos(api.get("/categorias"));
export const listarTodasCategorias = () => datos(api.get("/categorias/todas"));
export const crearCategoria = (cuerpo) => datos(api.post("/categorias", cuerpo));
export const editarCategoria = (id, cuerpo) => datos(api.patch(`/categorias/${id}`, cuerpo));
export const borrarCategoria = (id) => datos(api.delete(`/categorias/${id}`));
