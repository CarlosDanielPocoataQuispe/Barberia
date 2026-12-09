//req 6 validaciones de los campos antes de enviar (el backend las repite)
export const esCorreo = (v = "") => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const esCelular = (v = "") => /^[67]\d{7}$/.test(v.trim());
export const esNombre = (v = "") => /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]{3,80}$/.test(v.trim());

//req 9 fuerza de contrasena: debil, intermedio o fuerte (solo para mostrar la barra)
export function fuerzaPassword(p = "") {
  const reglas = [
    { ok: p.length >= 8, texto: "Mínimo 8 caracteres" },
    { ok: /[A-Z]/.test(p), texto: "Una mayúscula" },
    { ok: /[a-z]/.test(p), texto: "Una minúscula" },
    { ok: /\d/.test(p), texto: "Un número" },
    { ok: /[^A-Za-z0-9]/.test(p), texto: "Un símbolo (#, @, !...)" },
  ];
  const puntos = reglas.filter((r) => r.ok).length;
  const nivel = !p ? "" : puntos <= 2 ? "débil" : puntos <= 4 ? "intermedio" : "fuerte";
  return { nivel, puntos, reglas, porcentaje: (puntos / reglas.length) * 100 };
}
