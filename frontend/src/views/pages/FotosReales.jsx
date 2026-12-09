//req 3 galeria de fotos reales con visor ampliado (las fotos las sube el dueño)
import { useEffect, useState } from "react";
import { urlImagen } from "../../api/cliente";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { listarGaleria } from "../../models/galeriaModel";

export default function FotosReales() {
  const { c } = useContenido();
  const fotos = useDatos(listarGaleria).datos || [];
  const [seleccionada, setSeleccionada] = useState(null);

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && setSeleccionada(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  return (
    <section className="seccion">
      <div className="contenedor">
        <div className="titulo-seccion centrado">
          <span className="etiqueta">Galería</span>
          <h1>{c.galeria_titulo}</h1>
          <p>{c.galeria_texto}</p>
        </div>
        <div className="galeria">
          {fotos.map((f) => (
            <button key={f.id} onClick={() => setSeleccionada(f)} aria-label={`Ver ${f.titulo}`}>
              <img src={urlImagen(f.imagen)} alt={f.titulo} loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      {seleccionada && (
        <div className="visor" onClick={() => setSeleccionada(null)} role="dialog" aria-modal="true">
          <button className="btn chico cerrar" onClick={() => setSeleccionada(null)}>
            ✕ Cerrar
          </button>
          <div>
            <img src={urlImagen(seleccionada.imagen)} alt={seleccionada.titulo} />
            <p>{seleccionada.titulo}</p>
          </div>
        </div>
      )}
    </section>
  );
}
