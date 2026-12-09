//req 6 funciones pequeñas que usan varios modulos
export function fechaDeHoy(): string {
  return fechaTexto(new Date());
}
export function fechaTexto(d: Date): string {
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}
export function sumarDias(fecha: string, dias: number): string {
  const d = new Date(fecha + 'T12:00:00');
  d.setDate(d.getDate() + dias);
  return fechaTexto(d);
}
export function aMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}
export function aHora(minutos: number): string {
  const h = String(Math.floor(minutos / 60)).padStart(2, '0');
  const m = String(minutos % 60).padStart(2, '0');
  return `${h}:${m}`;
}
//req 9 fuerza de contrasena: debil, intermedio o fuerte
export function fuerzaPassword(p: string): { nivel: string; puntos: number } {
  const reglas = [p.length >= 8, /[A-Z]/.test(p), /[a-z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)];
  const puntos = reglas.filter(Boolean).length;
  const nivel = puntos <= 2 ? 'debil' : puntos <= 4 ? 'intermedio' : 'fuerte';
  return { nivel, puntos };
}
