//req 5 estado del backend, bitacora, usuarios y respaldo (programador)
import { api, datos, descargarArchivo } from "../api/cliente";

// mide si el backend responde y cuanto tarda
export async function probarBackend() {
  const inicio = performance.now();
  try {
    await api.get("/", { timeout: 4000 });
    return { conectado: true, ms: Math.round(performance.now() - inicio) };
  } catch {
    return { conectado: false, ms: null };
  }
}
export const leerEstadoSistema = () => datos(api.get("/sistema/estado"));
export const descargarRespaldo = () => descargarArchivo("/sistema/respaldo", "respaldo-barberia.json");
//req 13 bitacora
export const leerBitacora = () => datos(api.get("/bitacora"));
export const listarUsuarios = () => datos(api.get("/usuarios"));
export const cambiarEstadoUsuario = (id, activo) => datos(api.patch(`/usuarios/${id}/estado`, { activo }));
export const restablecerUsuario = (id) => datos(api.post(`/usuarios/${id}/restablecer`));
export const crearUsuario = (cuerpo) => datos(api.post("/usuarios", cuerpo));
