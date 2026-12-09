//req 10 formulario de login con captcha, req 11 muestra intentos restantes y bloqueo, req 6 valida antes de enviar
import { useState } from "react";
import { esCorreo } from "../../controllers/validaciones";
import { useAuth } from "../../controllers/AuthContext";
import { mensajeError } from "../../api/cliente";
import Captcha from "./Captcha";

export default function FormLogin({ alIngresar, irA }) {
  const { iniciarSesion } = useAuth();
  const [f, setF] = useState({ correo: "", contrasena: "", captcha_texto: "" });
  const [captchaId, setCaptchaId] = useState("");
  const [reinicio, setReinicio] = useState(0);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const cambiar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    if (!esCorreo(f.correo)) return setError("Escribe un correo válido.");
    if (!f.contrasena) return setError("Escribe tu contraseña.");
    if (!f.captcha_texto) return setError("Escribe el código de la imagen.");
    setCargando(true);
    try {
      const usuario = await iniciarSesion({ ...f, captcha_id: captchaId });
      alIngresar(usuario);
    } catch (fallo) {
      // el backend dice si fallo el captcha, la clave, cuantos intentos quedan o si hay bloqueo
      setError(mensajeError(fallo));
      setReinicio((n) => n + 1);
      setF({ ...f, contrasena: "", captcha_texto: "" });
    }
    setCargando(false);
  }

  return (
    <form onSubmit={enviar} noValidate>
      {error && (
        <div className="aviso error" role="alert">
          {error}
        </div>
      )}
      <div className="campo">
        <label htmlFor="correo">Correo</label>
        <input
          id="correo"
          type="email"
          autoComplete="username"
          value={f.correo}
          onChange={cambiar("correo")}
        />
      </div>
      <div className="campo">
        <label htmlFor="pass">Contraseña</label>
        <input
          id="pass"
          type="password"
          autoComplete="current-password"
          value={f.contrasena}
          onChange={cambiar("contrasena")}
        />
      </div>
      <div className="campo">
        <label htmlFor="cap">Escribe el código de la imagen</label>
        <Captcha onId={setCaptchaId} reinicio={reinicio} />
        <input
          id="cap"
          value={f.captcha_texto}
          onChange={cambiar("captcha_texto")}
          maxLength={5}
          autoComplete="off"
        />
      </div>
      <button className="btn primario" style={{ width: "100%" }} disabled={cargando}>
        {cargando ? "Verificando..." : "Ingresar"}
      </button>
      <p className="centrado" style={{ marginTop: "1rem", fontSize: ".88rem" }}>
        <a
          href="#recuperar"
          onClick={(e) => {
            e.preventDefault();
            irA("recuperar");
          }}
        >
          ¿Olvidaste tu contraseña?
        </a>
      </p>
    </form>
  );
}
