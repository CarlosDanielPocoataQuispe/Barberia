//req 6 validaciones de nombre, celular, correo y contrasenas, req 9 no deja registrar una contrasena debil
import { useState } from "react";
import { useAuth } from "../../controllers/AuthContext";
import { esCorreo, esCelular, esNombre, fuerzaPassword } from "../../controllers/validaciones";
import { mensajeError } from "../../api/cliente";
import BarraFuerza from "./BarraFuerza";

export default function FormRegistro({ alIngresar }) {
  const { registrar } = useAuth();
  const [f, setF] = useState({ nombre: "", celular: "", correo: "", contrasena: "", repetir: "" });
  const [err, setErr] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const cambiar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    const x = {};
    if (!esNombre(f.nombre)) x.nombre = "Escribe tu nombre completo (solo letras).";
    if (!esCelular(f.celular)) x.celular = "Celular de 8 dígitos que empiece con 6 o 7.";
    if (!esCorreo(f.correo)) x.correo = "Correo no válido.";
    if (!f.contrasena || fuerzaPassword(f.contrasena).nivel === "débil")
      x.contrasena = "La contraseña es débil. Cumple al menos 3 reglas.";
    if (f.contrasena !== f.repetir) x.repetir = "Las contraseñas no coinciden.";
    setErr(x);
    if (Object.keys(x).length) return;
    try {
      await registrar({ nombre: f.nombre, celular: f.celular, correo: f.correo, contrasena: f.contrasena });
      alIngresar();
    } catch (fallo) {
      setErrorGeneral(mensajeError(fallo));
    }
  }

  const campo = (clave, etiqueta, tipo = "text", extra = {}) => (
    <div className="campo">
      <label htmlFor={clave}>{etiqueta}</label>
      <input id={clave} type={tipo} value={f[clave]} onChange={cambiar(clave)} {...extra} />
      {err[clave] && <div className="error">{err[clave]}</div>}
    </div>
  );

  return (
    <form onSubmit={enviar} noValidate>
      {errorGeneral && <div className="aviso error">{errorGeneral}</div>}
      {campo("nombre", "Nombre completo", "text", { autoComplete: "name" })}
      {campo("celular", "Celular", "tel", { inputMode: "numeric", maxLength: 8, autoComplete: "tel" })}
      {campo("correo", "Correo", "email", { autoComplete: "email" })}
      {campo("contrasena", "Contraseña", "password", { autoComplete: "new-password" })}
      <BarraFuerza password={f.contrasena} />
      {campo("repetir", "Repite la contraseña", "password", { autoComplete: "new-password" })}
      <button className="btn primario" style={{ width: "100%" }}>
        Crear cuenta
      </button>
    </form>
  );
}
