//req 3 tarjeta de una promocion. el boton lleva a reservas con la promocion elegida
import { Link } from "react-router-dom";
import { urlImagen } from "../../api/cliente";
import { useContenido } from "../../controllers/ContenidoContext";
import { moneda } from "../../controllers/formato";
import CuentaRegresiva from "./CuentaRegresiva";

export default function TarjetaPromo({ promo }) {
  const { c } = useContenido();
  return (
    <article className="promo">
      <div className="promo-foto">
        <img src={urlImagen(promo.imagen)} alt={promo.titulo} loading="lazy" />
        <span className="promo-ocasion">{promo.ocasion}</span>
      </div>
      <div className="promo-cuerpo">
        <h3>{promo.titulo}</h3>
        {promo.descripcion && <p>{promo.descripcion}</p>}
        <p className="promo-servicio">Incluye: {promo.servicio}</p>
        <div className="promo-precios">
          <s>
            {moneda(c)} {promo.precio_normal}
          </s>
          <b>
            {moneda(c)} {promo.precio_promo}
          </b>
        </div>
        <div className="promo-datos">
          <span>Quedan {promo.stock_restante}</span>
          <span>Hasta el {promo.fecha_fin}</span>
        </div>
        <CuentaRegresiva fechaFin={promo.fecha_fin} />
        <Link to={`/reservas?promo=${promo.id}`} className="btn primario">
          Aprovechar promoción
        </Link>
      </div>
    </article>
  );
}
