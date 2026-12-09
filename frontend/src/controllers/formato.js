//req 4 funciones pequeñas de presentacion
export const linkWhatsApp = (numero, texto) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(texto || "Hola, quiero reservar un corte.")}`;
export const moneda = (c) => c.moneda || "Bs";
// "2026-11-25" -> "25/11/2026"
export const fechaCorta = (texto) => (texto ? String(texto).slice(0, 10).split("-").reverse().join("/") : "");
export const hoyTexto = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// texto para la cuenta regresiva: "termina en 3 d 4 h 12 min"
export function tiempoRestante(fechaFin) {
  const ms = new Date(fechaFin + "T23:59:59") - new Date();
  if (ms <= 0) return "Terminó";
  const minutos = Math.floor(ms / 60000);
  const dias = Math.floor(minutos / 1440);
  const horas = Math.floor((minutos % 1440) / 60);
  const min = minutos % 60;
  if (dias > 0) return `Termina en ${dias} d ${horas} h ${min} min`;
  return `Termina hoy · ${horas} h ${min} min`;
}
