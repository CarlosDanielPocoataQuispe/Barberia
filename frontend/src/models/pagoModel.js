//req 3 pagos y caja
import { api, datos } from "../api/cliente";

export const avisarPago = (cuerpo) => datos(api.post("/pagos", cuerpo));
export const cobrar = (cuerpo) => datos(api.post("/pagos/cobrar", cuerpo));
export const pagosPendientes = () => datos(api.get("/pagos/pendientes"));
export const verificarPago = (id) => datos(api.patch(`/pagos/${id}/verificar`));
export const rechazarPago = (id) => datos(api.patch(`/pagos/${id}/rechazar`));
export const leerCaja = (fecha) => datos(api.get("/pagos/caja", { params: { fecha } }));
export const cerrarCaja = (fecha) => datos(api.post("/pagos/caja/cerrar", { fecha }));
export const listarCierres = () => datos(api.get("/pagos/caja/cierres"));
