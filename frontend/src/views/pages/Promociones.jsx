//req 3 promociones vigentes (las crea el dueño en el panel). solo se ven las que estan dentro de sus fechas y con stock
import { Link } from "react-router-dom";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { linkWhatsApp } from "../../controllers/formato";
import { promocionesVigentes } from "../../models/promocionModel";
import TarjetaPromo from "../components/TarjetaPromo";

export default function Promociones() {
  const { c } = useContenido();
  const promos = useDatos(promocionesVigentes).datos || [];
  return (
    <section className="seccion">
      <div className="contenedor">
        <div className="titulo-seccion centrado">
          <span className="etiqueta">Ofertas</span>
          <h1>{c.promos_titulo}</h1>
          <p>{c.promos_texto}</p>
        </div>
        {promos.length === 0 ? (
          <div className="tarjeta centrado">
            <p>Por ahora no hay promociones vigentes.</p>
            <div className="fila-botones" style={{ justifyContent: "center" }}>
              <Link to="/cortes" className="btn">
                Ver cortes
              </Link>
              <a
                href={linkWhatsApp(c.whatsapp, "Hola, ¿tienen promociones?")}
                target="_blank"
                rel="noreferrer"
                className="btn primario"
              >
                Preguntar por WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <div className="grilla-promos">
            {promos.map((p) => (
              <TarjetaPromo key={p.id} promo={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
