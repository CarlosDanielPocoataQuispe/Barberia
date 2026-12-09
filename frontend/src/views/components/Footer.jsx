//req 14 pie de pagina y boton de whatsapp (los datos vienen de la base de datos)
import { Link } from "react-router-dom";
import { useContenido } from "../../controllers/ContenidoContext";
import { linkWhatsApp } from "../../controllers/formato";
import { useDatos } from "../../controllers/useDatos";
import { leerEstadoLocal } from "../../models/horarioModel";
import { IconoWhatsApp } from "./Iconos";

export default function Footer() {
  const { c } = useContenido();
  const { datos: estado } = useDatos(leerEstadoLocal);

  return (
    <>
      <footer className="footer">
        <div className="contenedor footer-grid">
          <div>
            <h3>{c.nombre_negocio}</h3>
            <p style={{ maxWidth: "320px" }}>
              {c.lema}. Atiende {c.barbero_nombre}.
            </p>
          </div>
          <div>
            <h3>Contacto</h3>
            <ul>
              <li>
                <b>Dirección</b> {c.direccion}
              </li>
              <li>
                <b>Teléfono</b> <a href={`tel:+591${c.telefono}`}>{c.telefono}</a>
              </li>
              <li>
                <b>WhatsApp</b>{" "}
                <a href={linkWhatsApp(c.whatsapp)} target="_blank" rel="noreferrer">
                  Escribir ahora
                </a>
              </li>
              <li>
                <b>Horario</b> {estado ? estado.texto_horario : ""}
              </li>
            </ul>
          </div>
          <div>
            <h3>Enlaces</h3>
            <ul>
              <li>
                <Link to="/cortes">Catálogo</Link>
              </li>
              <li>
                <Link to="/reservas">Reservar</Link>
              </li>
              <li>
                <Link to="/promociones">Promociones</Link>
              </li>
              <li>
                <Link to="/fidelidad">Fidelidad</Link>
              </li>
              <li>
                <Link to="/ubicacion">Ubicación</Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
      <a
        className="btn-whatsapp"
        href={linkWhatsApp(c.whatsapp)}
        target="_blank"
        rel="noreferrer"
        aria-label="Escribir por WhatsApp"
      >
        <IconoWhatsApp />
      </a>
    </>
  );
}
