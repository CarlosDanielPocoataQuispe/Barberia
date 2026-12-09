//req 3 ubicacion, horario y contacto (vienen de la base de datos)
//req 14 incluye un mensaje para clientes que no usan internet
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { linkWhatsApp } from "../../controllers/formato";
import { leerHorarios, leerEstadoLocal } from "../../models/horarioModel";

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default function Ubicacion() {
  const { c } = useContenido();
  const horarios = useDatos(leerHorarios).datos;
  const estado = useDatos(leerEstadoLocal).datos;
  return (
    <section className="seccion">
      <div className="contenedor">
        <div className="titulo-seccion centrado">
          <span className="etiqueta">Visítanos</span>
          <h1>{c.ubicacion_titulo}</h1>
          <p>{c.ubicacion_texto}</p>
        </div>
        <div className="ubicacion-grid">
          <iframe
            className="mapa"
            title="Mapa de la barbería"
            src={c.mapa_src}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <div className="tarjeta">
            <ul className="lista-info">
              <li>
                <b>Dirección</b>
                {c.direccion}
              </li>
              <li>
                <b>Horario</b>
                {estado ? estado.texto_horario : ""}
              </li>
              <li>
                <b>Teléfono / WhatsApp</b>
                {c.telefono}
              </li>
              <li>
                <b>Atiende</b>
                {c.barbero_nombre}
              </li>
            </ul>
            {horarios && (
              <ul className="lista-info">
                {horarios.dias.map((d) => (
                  <li key={d.dia_semana}>
                    <b>{DIAS[d.dia_semana]}</b>
                    {d.atiende ? `${d.abre} a ${d.cierra}` : "Cerrado"}
                  </li>
                ))}
              </ul>
            )}
            <p>{c.texto_presencial}</p>
            <div className="fila-botones">
              <a className="btn primario" href={c.mapa_link} target="_blank" rel="noreferrer">
                Cómo llegar
              </a>
              <a className="btn" href={linkWhatsApp(c.whatsapp)} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
              <a className="btn" href={`tel:+591${c.telefono}`}>
                Llamar
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
