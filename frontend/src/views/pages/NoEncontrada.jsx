//req 2 pagina 404
import { Link } from "react-router-dom";

export default function NoEncontrada() {
  return (
    <section className="seccion centrado">
      <div className="contenedor">
        <span className="etiqueta">Error 404</span>
        <h1>Página no encontrada</h1>
        <p>La página que buscas no existe.</p>
        <Link to="/" className="btn primario">
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}
