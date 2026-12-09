//req 2 menu principal del sitio, req 14 en celular es un cajon deslizable (boton hamburguesa)
//req 10 segun el rol aparece "mis citas" (cliente) o "panel" (dueño o programador)
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth, ROLES } from "../../controllers/AuthContext";
import { useContenido } from "../../controllers/ContenidoContext";
import { urlImagen } from "../../api/cliente";
import { IconoCalendario } from "./Iconos";

const ENLACES = [
  ["/", "Inicio"],
  ["/barbero", "Barbero"],
  ["/cortes", "Cortes"],
  ["/promociones", "Promos"],
  ["/fidelidad", "Fidelidad"],
  ["/fotos", "Galería"],
  ["/comentarios", "Opiniones"],
  ["/ubicacion", "Ubicación"],
];

export default function Header() {
  const [abierto, setAbierto] = useState(false);
  const { usuario, cerrarSesion, tieneRol } = useAuth();
  const { c } = useContenido();
  const { pathname } = useLocation();

  // cierra el cajon al cambiar de pagina
  useEffect(() => {
    setAbierto(false);
  }, [pathname]);

  // mientras el cajon esta abierto no se mueve la pagina y escape lo cierra
  useEffect(() => {
    document.body.classList.toggle("sin-scroll", abierto);
    const esc = (e) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", esc);
    return () => {
      document.body.classList.remove("sin-scroll");
      window.removeEventListener("keydown", esc);
    };
  }, [abierto]);

  //req 10 enlace personal segun el rol
  let miArea = null;
  if (tieneRol(ROLES.CLIENTE)) miArea = ["/mis-reservas", "Mis citas"];
  if (tieneRol(ROLES.DUENO, ROLES.PROGRAMADOR)) miArea = ["/panel", "Panel"];
  const puedeReservar = !tieneRol(ROLES.DUENO, ROLES.PROGRAMADOR);

  const enlacesCajon = [...ENLACES];
  if (puedeReservar) enlacesCajon.splice(3, 0, ["/reservas", "Reservas"]);
  if (miArea) enlacesCajon.push(miArea);

  const clase = ({ isActive }) => (isActive ? "activo" : "");
  const primerNombre = usuario ? usuario.nombre.split(" ")[0] : "";
  const [palabra1, ...resto] = (c.nombre_negocio || "").split(" ");

  return (
    <>
      <header className="header">
        <div className="contenedor">
          <Link to="/" className="marca" aria-label="Ir al inicio">
            {c.logo && <img src={urlImagen(c.logo)} alt="Logo" />}
            <div>
              <span>
                <b>{palabra1}</b> {resto.join(" ")}
              </span>
              <small>El Alto · Bolivia</small>
            </div>
          </Link>

          <nav className="nav" aria-label="Menú principal">
            {ENLACES.map(([to, texto]) => (
              <NavLink key={to} to={to} end={to === "/"} className={clase}>
                {texto}
              </NavLink>
            ))}
          </nav>

          <div className="acciones-header">
            {puedeReservar && (
              <Link to="/reservas" className="btn chico primario">
                <IconoCalendario className="icono-btn" /> Reservar
              </Link>
            )}
            {miArea && (
              <Link to={miArea[0]} className="btn chico">
                {miArea[1]}
              </Link>
            )}
            {usuario ? (
              <>
                <span className="usuario-chip">{primerNombre}</span>
                <button className="btn chico" onClick={cerrarSesion}>
                  Salir
                </button>
              </>
            ) : (
              <Link to="/login" className="btn chico">
                Ingresar
              </Link>
            )}
            <button
              className={`hamburguesa ${abierto ? "abierta" : ""}`}
              onClick={() => setAbierto(!abierto)}
              aria-label="Abrir menú"
              aria-expanded={abierto}
            >
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* cajon deslizable para celular */}
      <div className={`cajon-fondo ${abierto ? "visible" : ""}`} onClick={() => setAbierto(false)} />
      <aside className={`cajon ${abierto ? "abierto" : ""}`} aria-hidden={!abierto}>
        <div className="cajon-cabecera">
          <span className="marca">
            {c.logo && <img src={urlImagen(c.logo)} alt="" />}
            <span>{c.nombre_negocio}</span>
          </span>
          <button className="btn chico" onClick={() => setAbierto(false)} aria-label="Cerrar menú">
            ✕
          </button>
        </div>
        {enlacesCajon.map(([to, texto]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => `enlace ${isActive ? "activo" : ""}`}
          >
            {texto}
          </NavLink>
        ))}
        <div className="fila-botones">
          {usuario ? (
            <button className="btn" onClick={cerrarSesion}>
              Salir ({primerNombre})
            </button>
          ) : (
            <Link to="/login" className="btn primario">
              Ingresar / Crear cuenta
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
