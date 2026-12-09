//req 7 y req 8 reportes: datos del grafico y descarga de pdf o csv
import { api, datos, descargarArchivo } from "../api/cliente";

export const leerEstadisticas = () => datos(api.get("/reportes/estadisticas"));
export const descargarReporte = (tipo, desde, hasta) =>
  descargarArchivo(`/reportes/ingresos/${tipo}`, `reporte-ingresos.${tipo}`, { desde, hasta });
