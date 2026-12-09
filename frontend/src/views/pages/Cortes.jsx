//req 3 catalogo de servicios con filtro por categoria (viene de la base de datos)
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { listarServicios, listarCategorias } from "../../models/servicioModel";
import TarjetaCorte from "../components/TarjetaCorte";

export default function Cortes() {
  const { c } = useContenido();
  // si llegas con ?categoria=2 ese filtro ya viene elegido
  const [params] = useSearchParams();
  const [cat, setCat] = useState(params.get("categoria") || "todos");
  const servicios = useDatos(listarServicios).datos || [];
  const categorias = useDatos(listarCategorias).datos || [];
  const visibles =
    cat === "todos" ? servicios : servicios.filter((s) => String(s.categoria_id) === String(cat));

  return (
    <section className="seccion">
      <div className="contenedor">
        <div className="titulo-seccion centrado">
          <span className="etiqueta">Catálogo</span>
          <h1>{c.cortes_titulo}</h1>
          <p>{c.cortes_texto}</p>
        </div>
        <div className="filtros">
          <button className={cat === "todos" ? "activo" : ""} onClick={() => setCat("todos")}>
            Todos
          </button>
          {categorias.map((g) => (
            <button
              key={g.id}
              className={String(cat) === String(g.id) ? "activo" : ""}
              onClick={() => setCat(String(g.id))}
            >
              {g.nombre}
            </button>
          ))}
        </div>
        <div className="grilla-cortes">
          {visibles.map((s) => (
            <TarjetaCorte key={s.id} servicio={s} />
          ))}
        </div>
      </div>
    </section>
  );
}
