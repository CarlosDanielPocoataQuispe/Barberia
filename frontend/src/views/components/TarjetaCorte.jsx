//req 3 tarjeta de un servicio (la usan inicio y cortes)
import { Link } from "react-router-dom";
import { urlImagen } from "../../api/cliente";
import { useContenido } from "../../controllers/ContenidoContext";
import { moneda } from "../../controllers/formato";

export default function TarjetaCorte({ servicio: s }) {
  const { c } = useContenido();
  return (
    <article className="corte">
      <img src={urlImagen(s.imagen)} alt={s.nombre} loading="lazy" />
      <div className="corte-cuerpo">
        <h3>{s.nombre}</h3>
        <p>{s.descripcion}</p>
        <div className="corte-pie">
          <div>
            <span className="precio">
              {moneda(c)} {s.precio}
            </span>
            <div className="duracion">~{s.duracion_min} min</div>
          </div>
          <Link to={`/reservas?servicio=${s.id}`} className="btn chico primario">
            Reservar
          </Link>
        </div>
      </div>
    </article>
  );
}
