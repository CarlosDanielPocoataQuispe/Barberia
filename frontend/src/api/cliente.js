//req 4 conexion con el backend de nestjs usando axios
import axios from "axios";

export const URL_API = import.meta.env.VITE_API_URL || "http://localhost:3001";
export const api = axios.create({ baseURL: URL_API });

// cada peticion lleva el token del usuario (si inicio sesion)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// atajo: devuelve solo los datos de la respuesta
export const datos = (promesa) => promesa.then((respuesta) => respuesta.data);

//req 17 las fotos de ejemplo estan en public/uploads (las sirve el propio sitio) y las nuevas llegan como direccion completa de supabase storage
export function urlImagen(ruta) {
  return ruta || "";
}

// mensaje de error para mostrar al usuario (viene del backend)
export function mensajeError(error) {
  const mensaje = error?.response?.data?.message;
  if (Array.isArray(mensaje)) return mensaje.join(". ");
  return mensaje || "no se pudo conectar con el servidor";
}

//req 7 descarga un archivo (pdf, csv o json) desde el backend
export async function descargarArchivo(ruta, nombre, params = {}) {
  const respuesta = await api.get(ruta, { params, responseType: "blob" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(respuesta.data);
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}
