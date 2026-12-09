//req 3 clientes (incluye los que no usan internet)
import { api, datos } from "../api/cliente";

export const buscarClientes = (q) => datos(api.get("/clientes", { params: { q } }));
export const crearCliente = (cuerpo) => datos(api.post("/clientes", cuerpo));
export const editarCliente = (id, cuerpo) => datos(api.patch(`/clientes/${id}`, cuerpo));
export const historialCliente = (id) => datos(api.get(`/clientes/${id}/historial`));
