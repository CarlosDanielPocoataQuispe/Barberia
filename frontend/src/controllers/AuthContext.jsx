//req 10 sesion del usuario: login, registro, salir y permisos por rol (el backend decide todo, aqui solo se guarda el token)
import { createContext, useContext, useEffect, useState } from "react";
import {
  entrar,
  registrar as registrarCuenta,
  salir as salirDelSistema,
  leerSesion,
} from "../models/authModel";

const Contexto = createContext(null);
export const useAuth = () => useContext(Contexto);
export const ROLES = { PROGRAMADOR: "programador", DUENO: "dueno", CLIENTE: "cliente" };

export function AuthProvider({ children }) {
  const [listo, setListo] = useState(false);
  const [usuario, setUsuario] = useState(null);

  // si hay token guardado se pregunta al backend quien es
  useEffect(() => {
    async function recuperar() {
      if (localStorage.getItem("token")) {
        try {
          const sesion = await leerSesion();
          setUsuario(sesion.usuario);
        } catch {
          localStorage.removeItem("token");
        }
      }
      setListo(true);
    }
    recuperar();
  }, []);

  function guardarSesion(sesion) {
    localStorage.setItem("token", sesion.token);
    setUsuario(sesion.usuario);
    return sesion.usuario;
  }

  //req 10 y 11 el backend revisa captcha, clave y bloqueo por intentos
  const iniciarSesion = async (cuerpo) => guardarSesion(await entrar(cuerpo));
  const registrar = async (cuerpo) => guardarSesion(await registrarCuenta(cuerpo));

  //req 13 al salir el backend guarda el evento en la bitacora
  async function cerrarSesion() {
    try {
      await salirDelSistema();
    } catch {
      // si el token ya vencio igual se cierra
    }
    localStorage.removeItem("token");
    sessionStorage.removeItem("aviso-fidelidad");
    setUsuario(null);
  }

  const tieneRol = (...roles) => !!usuario && roles.includes(usuario.rol);

  if (!listo) return null;
  return (
    <Contexto.Provider value={{ usuario, iniciarSesion, registrar, cerrarSesion, tieneRol }}>
      {children}
    </Contexto.Provider>
  );
}
