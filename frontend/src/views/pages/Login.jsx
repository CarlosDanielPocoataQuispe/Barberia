//req 10 ingresar, crear cuenta y recuperar contrasena (req 11 y 12)
import { useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { useAuth, ROLES } from "../../controllers/AuthContext";
import FormLogin from "../components/FormLogin";
import FormRegistro from "../components/FormRegistro";
import FormRecuperar from "../components/FormRecuperar";

export default function Login() {
  const [modo, setModo] = useState("login");
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();

  const destino = (u) => state?.from || (u?.rol === ROLES.CLIENTE ? "/reservas" : "/panel");
  if (usuario && modo !== "registro") return <Navigate to={destino(usuario)} replace />;

  return (
    <section className="seccion">
      <div className="caja-auth tarjeta">
        {modo !== "recuperar" && (
          <div className="pestanas">
            <button className={modo === "login" ? "activo" : ""} onClick={() => setModo("login")}>
              Ingresar
            </button>
            <button className={modo === "registro" ? "activo" : ""} onClick={() => setModo("registro")}>
              Crear cuenta
            </button>
          </div>
        )}
        {modo === "recuperar" && <h2 style={{ fontSize: "1.5rem" }}>Recuperar contraseña</h2>}
        {modo === "login" && (
          <FormLogin alIngresar={(u) => navigate(destino(u), { replace: true })} irA={setModo} />
        )}
        {modo === "registro" && (
          <FormRegistro alIngresar={() => navigate(state?.from || "/reservas", { replace: true })} />
        )}
        {modo === "recuperar" && <FormRecuperar irA={setModo} />}
      </div>
    </section>
  );
}
