//req 3 programa de fidelidad (los calculos los hace el backend)
import { api, datos } from "../api/cliente";

export const leerReglasPublicas = () => datos(api.get("/fidelidad/reglas"));
export const miResumen = () => datos(api.get("/fidelidad/mi-resumen"));
export const miAviso = () => datos(api.get("/fidelidad/aviso"));
export const solicitarCanje = (servicio_id) => datos(api.post("/fidelidad/canjes", { servicio_id }));
export const cancelarCanje = (id) => datos(api.patch(`/fidelidad/canjes/${id}/cancelar`));

// dueño
export const resumenCliente = (id) => datos(api.get(`/fidelidad/clientes/${id}/resumen`));
export const canjearPorCliente = (id, servicio_id) =>
  datos(api.post(`/fidelidad/clientes/${id}/canjes`, { servicio_id }));
export const listarCanjes = (estado) => datos(api.get("/fidelidad/canjes", { params: { estado } }));
export const aprobarCanje = (id) => datos(api.patch(`/fidelidad/canjes/${id}/aprobar`));
export const rechazarCanje = (id, nota) => datos(api.patch(`/fidelidad/canjes/${id}/rechazar`, { nota }));
export const crearAjuste = (cuerpo) => datos(api.post("/fidelidad/ajustes", cuerpo));
export const guardarReglas = (cuerpo) => datos(api.put("/fidelidad/reglas", cuerpo));
export const listarTextos = () => datos(api.get("/fidelidad/textos/todos"));
export const crearTexto = (cuerpo) => datos(api.post("/fidelidad/textos", cuerpo));
export const editarTexto = (id, cuerpo) => datos(api.patch(`/fidelidad/textos/${id}`, cuerpo));
export const borrarTexto = (id) => datos(api.delete(`/fidelidad/textos/${id}`));
