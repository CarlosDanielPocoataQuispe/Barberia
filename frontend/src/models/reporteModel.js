//req 7 y req 8 reportes: datos de los graficos, vista previa del pdf y descarga de pdf o csv
import { api, datos, descargarArchivo } from "../api/cliente";

export const leerEstadisticas = (desde, hasta) => datos(api.get("/reportes/estadisticas", { params: { desde, hasta } }));

export const descargarReporte = (tipo, desde, hasta) =>
  descargarArchivo(`/reportes/ingresos/${tipo}`, `reporte-${desde || "desde"}-a-${hasta || "hoy"}.${tipo}`, { desde, hasta });

//req 7 vista previa: abre el pdf en otra pestaña con los botones de imprimir y descargar del navegador
export async function verReportePdf(desde, hasta) {
  const ventana = window.open("", "_blank");
  if (ventana) ventana.document.write("<p style='font-family:sans-serif;padding:1rem'>Generando el reporte...</p>");
  try {
    const respuesta = await api.get("/reportes/ingresos/pdf", { params: { desde, hasta }, responseType: "blob" });
    const direccion = URL.createObjectURL(new Blob([respuesta.data], { type: "application/pdf" }));
    if (ventana) {
      ventana.location.href = direccion;
      return { mensaje: "Reporte abierto en otra pestaña: desde ahí puedes imprimirlo o descargarlo" };
    }
    await descargarReporte("pdf", desde, hasta);
    return { mensaje: "El navegador bloqueó la ventana nueva, por eso se descargó el PDF" };
  } catch (error) {
    if (ventana) ventana.close();
    throw error;
  }
}
