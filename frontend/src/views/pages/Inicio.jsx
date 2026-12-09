//req 1 pagina de inicio: presenta el objetivo del sistema, req 2 tiene enlaces a las demas secciones
//todos los textos e imagenes vienen de la base de datos (el dueño los edita en el panel > contenido)
import { Link } from "react-router-dom";
import { urlImagen } from "../../api/cliente";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { linkWhatsApp, moneda } from "../../controllers/formato";
import { listarServicios, listarCategorias } from "../../models/servicioModel";
import { leerEstadoLocal } from "../../models/horarioModel";
import { promocionesVigentes } from "../../models/promocionModel";
import { comentariosPublicos } from "../../models/comentarioModel";
import TarjetaCorte from "../components/TarjetaCorte";
import TarjetaPromo from "../components/TarjetaPromo";
import Contador from "../components/Contador";
import Comparador from "../components/Comparador";
import CarrilesOpiniones from "../components/CarrilesOpiniones";
import { IconoTijeras, IconoBrillo, IconoNavaja } from "../components/Iconos";

const ICONOS = [IconoTijeras, IconoBrillo, IconoNavaja];

export default function Inicio() {
  const { c } = useContenido();
  const servicios = useDatos(listarServicios).datos || [];
  const categorias = useDatos(listarCategorias).datos || [];
  const estado = useDatos(leerEstadoLocal).datos;
  const promos = useDatos(promocionesVigentes).datos || [];
  const opiniones = useDatos(comentariosPublicos).datos || [];

  const destacados = servicios.filter((s) => s.destacado).slice(0, 3);
  const precioDesde = servicios.length ? Math.min(...servicios.map((s) => s.precio)) : 0;
  const palabras = servicios.map((s) => s.nombre);
  const turno = estado?.proximo_turno;

  return (
    <div className="inicio-pagina">
      {/* 1. hero */}
      <section className="inicio-hero" style={{ "--hero-imagen": `url(${urlImagen(c.hero_imagen)})` }}>
        <div className="contenedor">
          <div className="inicio-hero-texto">
            <span className="inicio-hero-badge">{c.hero_etiqueta}</span>
            <h1>
              {c.hero_titulo} <em>{c.hero_resaltado}</em>
            </h1>
            <p>{c.hero_texto}</p>
            <div className="inicio-hero-acciones">
              <Link to="/reservas" className="btn primario">
                Agendar mi turno
              </Link>
              <Link to="/cortes" className="btn">
                Ver cortes
              </Link>
              <a href={linkWhatsApp(c.whatsapp)} target="_blank" rel="noreferrer" className="btn">
                WhatsApp
              </a>
            </div>
            {/* estado del local y proximo turno (los calcula el backend con el horario) */}
            {estado && (
              <div className="inicio-estado">
                <span className={`punto-estado ${estado.abierto ? "abierto" : ""}`} />
                <span>{estado.texto}</span>
                {turno && (
                  <span className="inicio-estado-turno">
                    Próximo turno libre: {turno.cuando}, {turno.hora}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. numeros reales */}
      {estado && servicios.length > 0 && (
        <div className="inicio-stats contenedor" data-revelar>
          <div className="inicio-stats-caja">
            <div className="inicio-stat">
              <Contador valor={servicios.length} />
              <span>Servicios</span>
            </div>
            <div className="inicio-stat">
              <Contador valor={precioDesde} prefijo={moneda(c) + " "} />
              <span>Cortes desde</span>
            </div>
            <div className="inicio-stat">
              <Contador valor={estado.dias_atencion} />
              <span>Días por semana</span>
            </div>
            <div className="inicio-stat">
              <Contador valor={estado.horas_por_dia} sufijo=" h" />
              <span>Atención por día</span>
            </div>
          </div>
        </div>
      )}

      {/* 2b. promociones vigentes (las crea el dueño) */}
      {promos.length > 0 && (
        <section className="seccion alt">
          <div className="contenedor">
            <div className="titulo-seccion centrado" data-revelar>
              <span className="etiqueta">{c.promos_titulo}</span>
              <h2>{c.promos_texto}</h2>
            </div>
            <div className="grilla-promos">
              {promos.slice(0, 3).map((p, i) => (
                <div key={p.id} data-revelar style={{ "--retraso": `${i * 0.15}s` }}>
                  <TarjetaPromo promo={p} />
                </div>
              ))}
            </div>
            <p className="centrado" style={{ marginTop: "2.5rem" }}>
              <Link to="/promociones" className="btn">
                Ver todas las promociones
              </Link>
            </p>
          </div>
        </section>
      )}

      {/* 3. categorias de servicios */}
      <section className="seccion">
        <div className="contenedor">
          <div className="titulo-seccion centrado" data-revelar>
            <span className="etiqueta">{c.servicios_etiqueta}</span>
            <h2>{c.servicios_titulo}</h2>
            <p>{c.servicios_texto}</p>
          </div>
          <div className="inicio-rituales">
            {categorias.map((g, i) => {
              const Icono = ICONOS[i % ICONOS.length];
              return (
                <Link
                  key={g.id}
                  to={`/cortes?categoria=${g.id}`}
                  className="inicio-ritual"
                  data-revelar
                  style={{ "--retraso": `${i * 0.15}s` }}
                >
                  <div className="inicio-ritual-texto">
                    <Icono className="inicio-ritual-icono" />
                    <h3>{g.nombre}</h3>
                    <p>{g.descripcion}</p>
                  </div>
                  <img src={urlImagen(g.imagen)} alt={g.nombre} loading="lazy" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3b. las dos fotos (un corte y el barbero) */}
      <section className="seccion alt">
        <div className="contenedor inicio-calma">
          <div className="inicio-collage" data-revelar>
            <div className="inicio-sello" aria-hidden="true">
              {c.exp_sello}
            </div>
            <div className="inicio-polaroid">
              <img src={urlImagen(c.exp_foto1)} alt={c.exp_foto1_texto} />
              <p>{c.exp_foto1_texto}</p>
            </div>
            <div className="inicio-polaroid inicio-polaroid-2">
              <img src={urlImagen(c.exp_foto2)} alt={c.exp_foto2_texto} />
              <p>{c.exp_foto2_texto}</p>
            </div>
          </div>
          <div data-revelar style={{ "--retraso": "0.15s" }}>
            <span className="etiqueta">{c.exp_etiqueta}</span>
            <h2>{c.exp_titulo}</h2>
            <p>{c.exp_texto}</p>
            <Link to="/barbero" className="btn">
              Conocer al barbero
            </Link>
          </div>
        </div>
      </section>

      {/* 4. cortes destacados (el dueño elige cuales) */}
      {destacados.length > 0 && (
        <section className="seccion">
          <div className="contenedor">
            <div className="titulo-seccion" data-revelar>
              <span className="etiqueta">{c.dest_etiqueta}</span>
              <h2>{c.dest_titulo}</h2>
              <p>{c.dest_texto}</p>
            </div>
            <div className="inicio-catalogo">
              {destacados.map((s, i) => (
                <div key={s.id} data-revelar style={{ "--retraso": `${i * 0.15}s` }}>
                  <TarjetaCorte servicio={s} />
                </div>
              ))}
            </div>
            <p style={{ marginTop: "2.5rem" }}>
              <Link to="/cortes" className="btn">
                Ver catálogo completo
              </Link>
            </p>
          </div>
        </section>
      )}

      {/* 5. comparador de fotos */}
      <section className="seccion alt">
        <div className="contenedor inicio-comparar">
          <div data-revelar>
            <span className="etiqueta">{c.comp_etiqueta}</span>
            <h2>{c.comp_titulo}</h2>
            <p>{c.comp_texto}</p>
            <div className="fila-botones">
              <Link to="/fotos" className="btn">
                Ver galería
              </Link>
              <Link to="/reservas" className="btn primario">
                Reservar
              </Link>
            </div>
          </div>
          <div data-revelar style={{ "--retraso": "0.15s" }}>
            <Comparador
              izquierda={{ src: urlImagen(c.comp_foto_izq), etiqueta: c.comp_texto_izq }}
              derecha={{ src: urlImagen(c.comp_foto_der), etiqueta: c.comp_texto_der }}
            />
          </div>
        </div>
      </section>

      {/* 6. sobre el barbero */}
      <section className="seccion">
        <div className="contenedor inicio-carlos">
          <div className="inicio-carlos-foto" data-revelar>
            <img src={urlImagen(c.barbero_foto)} alt={c.barbero_nombre} loading="lazy" />
          </div>
          <div data-revelar style={{ "--retraso": "0.15s" }}>
            <h2>{c.barbero_saludo}</h2>
            <blockquote className="inicio-cita">“{c.barbero_cita}”</blockquote>
            <p>{c.barbero_texto1}</p>
            <div className="inicio-firma">
              {c.barbero_firma}
              <small>{c.barbero_cargo}</small>
            </div>
            <Link to="/barbero" className="btn">
              Conocer más
            </Link>
          </div>
        </div>
      </section>

      {/* 7. opiniones en carriles que se mueven */}
      <section className="seccion alt">
        <div className="contenedor">
          <div className="titulo-seccion centrado" data-revelar>
            <span className="etiqueta">{c.opiniones_etiqueta}</span>
            <h2>{c.opiniones_titulo}</h2>
          </div>
        </div>
        <CarrilesOpiniones opiniones={opiniones.slice(0, 12)} />
        <p className="centrado" style={{ marginTop: "2.5rem" }}>
          <Link to="/comentarios" className="btn">
            Ver todas las opiniones
          </Link>
        </p>
      </section>

      {/* 8. franja de palabras */}
      {palabras.length > 0 && (
        <div className="inicio-marquesina" aria-hidden="true">
          <div className="inicio-marquesina-pista">
            {[...palabras, ...palabras].map((p, i) => (
              <span key={i}>
                {p} <b>✦</b>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 9. cierre */}
      <section className="seccion">
        <div className="contenedor" data-revelar>
          <div className="inicio-cierre-caja">
            <div>
              <h2>
                {c.cierre_titulo} <em>{c.cierre_resaltado}</em>
              </h2>
              <p>
                Estamos en {c.direccion}. {c.cierre_texto}
              </p>
            </div>
            <div className="fila-botones">
              <Link to="/reservas" className="btn primario">
                Reservar turno
              </Link>
              <Link to="/ubicacion" className="btn">
                Cómo llegar
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
