//req 7 y req 8 reportes: datos de los graficos, vista previa del pdf y descarga de pdf o csv
import { api, datos, descargarArchivo } from "../api/cliente";

export const leerEstadisticas = (desde, hasta) => datos(api.get("/reportes/estadisticas", { params: { desde, hasta } }));

export const descargarReporte = (tipo, desde, hasta) =>
  descargarArchivo(`/reportes/ingresos/${tipo}`, `reporte-${desde || "desde"}-a-${hasta || "hoy"}.${tipo}`, { desde, hasta });

//req 7 vista previa: abre el pdf en una ventana aparte (no en una pestaña) con los botones de imprimir y descargar del navegador
export async function verReportePdf(desde, hasta) {
  const ancho = Math.min(1000, window.screen.availWidth - 80);
  const alto = Math.min(800, window.screen.availHeight - 80);
  const izquierda = Math.round((window.screen.availWidth - ancho) / 2);
  const arriba = Math.round((window.screen.availHeight - alto) / 2);
  const ventana = window.open("", "reporte_barberia", `popup=yes,width=${ancho},height=${alto},left=${izquierda},top=${arriba},resizable=yes,scrollbars=yes`);
  if (ventana) ventana.document.write("<p style='font-family:sans-serif;padding:1rem'>Generando el reporte...</p>");
  try {
    const respuesta = await api.get("/reportes/ingresos/pdf", { params: { desde, hasta }, responseType: "blob" });
    const direccion = URL.createObjectURL(new Blob([respuesta.data], { type: "application/pdf" }));
    if (ventana) {
      ventana.location.href = direccion;
      return { mensaje: "Vista previa abierta en una ventana: desde ahí puedes imprimir o descargar el reporte" };
    }
    await descargarReporte("pdf", desde, hasta);
    return { mensaje: "El navegador bloqueó la ventana, por eso se descargó el PDF" };
  } catch (error) {
    if (ventana) ventana.close();
    throw error;
  }
}
