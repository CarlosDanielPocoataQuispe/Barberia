//req 10 llamadas al backend: login, registro, recuperar contrasena
import { api, datos } from "../api/cliente";

export const pedirCaptcha = () => datos(api.get("/auth/captcha"));
export const entrar = (cuerpo) => datos(api.post("/auth/login", cuerpo));
export const registrar = (cuerpo) => datos(api.post("/auth/registro", cuerpo));
export const salir = () => datos(api.post("/auth/salir"));
export const leerSesion = () => datos(api.get("/auth/yo"));
//req 12 recuperar contrasena
export const pedirCodigo = (correo) => datos(api.post("/auth/recuperar", { correo }));
export const cambiarConCodigo = (cuerpo) => datos(api.post("/auth/restablecer", cuerpo));
export const cambiarContrasena = (cuerpo) => datos(api.patch("/auth/contrasena", cuerpo));
