//req 3 reservas (cliente y dueño)
import { api, datos } from "../api/cliente";

export const crearReserva = (cuerpo) => datos(api.post("/reservas", cuerpo));
export const misReservas = () => datos(api.get("/reservas/mias"));
export const editarReserva = (id, cuerpo) => datos(api.patch(`/reservas/${id}/editar`, cuerpo));
export const cancelarReserva = (id) => datos(api.patch(`/reservas/${id}/cancelar`));
export const confirmarAtencion = (id) => datos(api.patch(`/reservas/${id}/confirmar-atencion`));

export const listarReservas = (periodo, estado) =>
  datos(api.get("/reservas", { params: { periodo, estado } }));
export const cambiarEstadoReserva = (id, estado) => datos(api.patch(`/reservas/${id}/estado`, { estado }));
export const reservaPresencial = (cuerpo) => datos(api.post("/reservas/presencial", cuerpo));
export const borrarReserva = (id) => datos(api.delete(`/reservas/${id}`));
