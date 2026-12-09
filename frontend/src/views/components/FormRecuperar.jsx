//req 12 recuperar contrasena: 1) pedir codigo, 2) escribir la nueva contrasena
import { useState } from "react";
import { esCorreo, fuerzaPassword } from "../../controllers/validaciones";
import { pedirCodigo, cambiarConCodigo } from "../../models/authModel";
import { mensajeError } from "../../api/cliente";
import BarraFuerza from "./BarraFuerza";
import AvisoPendiente from "./AvisoPendiente";

export default function FormRecuperar({ irA }) {
  const [paso, setPaso] = useState(1);
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [clave, setClave] = useState("");
  const [codigoPruebas, setCodigoPruebas] = useState("");
  const [mensaje, setMensaje] = useState(null);

  async function pedir(e) {
    e.preventDefault();
    if (!esCorreo(correo)) return setMensaje({ tipo: "error", texto: "Escribe un correo válido." });
    try {
      const respuesta = await pedirCodigo(correo);
      setCodigoPruebas(respuesta.codigo || "");
      setMensaje({ tipo: "info", texto: respuesta.mensaje });
      setPaso(2);
    } catch (fallo) {
      setMensaje({ tipo: "error", texto: mensajeError(fallo) });
    }
  }

  async function cambiar(e) {
    e.preventDefault();
    if (!clave || fuerzaPassword(clave).nivel === "débil")
      return setMensaje({ tipo: "error", texto: "La contraseña es débil." });
    try {
      await cambiarConCodigo({ correo, codigo, contrasena: clave });
      setMensaje({ tipo: "ok", texto: "Contraseña actualizada. Ya puedes ingresar." });
      setTimeout(() => irA("login"), 1400);
    } catch (fallo) {
      setMensaje({ tipo: "error", texto: mensajeError(fallo) });
    }
  }

  return (
    <form onSubmit={paso === 1 ? pedir : cambiar} noValidate>
      {mensaje && (
        <div className={`aviso ${mensaje.tipo}`} role="alert">
          {mensaje.texto}
        </div>
      )}
      {paso === 1 ? (
        <>
          <p>
            Escribe el correo de tu cuenta y se generará un código de 6 dígitos. Si no tienes internet o no
            recibes el código, pide una contraseña temporal en la barbería.
          </p>
          <div className="campo">
            <label htmlFor="rc">Correo</label>
            <input id="rc" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} />
          </div>
          <button className="btn primario" style={{ width: "100%" }}>
            Pedir código
          </button>
        </>
      ) : (
        <>
          {codigoPruebas && (
            <div className="aviso info">
              Modo pruebas: tu código es <b>{codigoPruebas}</b>.{" "}
              <AvisoPendiente texto="el envío por correo o sms pondrá después" />
            </div>
          )}
          <div className="campo">
            <label htmlFor="cd">Código de 6 dígitos</label>
            <input
              id="cd"
              inputMode="numeric"
              maxLength={6}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
            />
          </div>
          <div className="campo">
            <label htmlFor="np">Nueva contraseña</label>
            <input
              id="np"
              type="password"
              autoComplete="new-password"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
            />
          </div>
          <BarraFuerza password={clave} />
          <button className="btn primario" style={{ width: "100%" }}>
            Cambiar contraseña
          </button>
        </>
      )}
      <p className="centrado" style={{ marginTop: "1rem", fontSize: ".88rem" }}>
        <a
          href="#login"
          onClick={(e) => {
            e.preventDefault();
            irA("login");
          }}
        >
          Volver a ingresar
        </a>
      </p>
    </form>
  );
}
