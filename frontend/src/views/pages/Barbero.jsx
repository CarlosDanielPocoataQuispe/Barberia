//req 3 seccion del barbero: textos y foto vienen de la base de datos
import { Link } from "react-router-dom";
import { urlImagen } from "../../api/cliente";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { linkWhatsApp } from "../../controllers/formato";
import { listarCategorias } from "../../models/servicioModel";

export default function Barbero() {
  const { c } = useContenido();
  const categorias = useDatos(listarCategorias).datos || [];
  return (
    <>
      <section className="seccion">
        <div className="contenedor barbero-grid">
          <div className="foto-carlos">
            <img src={urlImagen(c.barbero_foto)} alt={c.barbero_nombre} />
          </div>
          <div>
            <span className="etiqueta">El barbero</span>
            <h1>{c.barbero_nombre}</h1>
            <p style={{ color: "var(--color-acento)" }}>
              {c.barbero_edad} años · {c.barbero_cargo}
            </p>
            <p>{c.barbero_texto1}</p>
            <p>{c.barbero_texto2}</p>
            <p>{c.barbero_texto3}</p>
            <div className="fila-botones">
              <Link to="/reservas" className="btn primario">
                Reservar
              </Link>
              <a className="btn" href={linkWhatsApp(c.whatsapp)} target="_blank" rel="noreferrer">
                WhatsApp {c.telefono}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="seccion alt">
        <div className="contenedor">
          <div className="titulo-seccion centrado">
            <span className="etiqueta">Especialidades</span>
            <h2>En qué soy especialista</h2>
          </div>
          <div className="especialidades">
            {categorias.map((g) => (
              <article className="corte" key={g.id}>
                <img src={urlImagen(g.imagen)} alt={g.nombre} />
                <div className="corte-cuerpo">
                  <h3>{g.nombre}</h3>
                  <p>{g.descripcion}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
