//req 14 efectos de todo el sitio: barra de progreso, volver arriba, aparecer al bajar y luz del mouse
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

export default function EfectosGlobales() {
  const { pathname } = useLocation();
  const barra = useRef(null);
  const [mostrarSubir, setMostrarSubir] = useState(false);

  // barra de progreso, encabezado mas bajo y boton de subir
  useEffect(() => {
    function alBajar() {
      const y = window.scrollY;
      const alto = document.documentElement.scrollHeight - window.innerHeight;
      barra.current.style.width = (alto > 0 ? (y / alto) * 100 : 0) + "%";
      document.body.classList.toggle("con-scroll", y > 60);
      setMostrarSubir(y > 500);
    }
    window.addEventListener("scroll", alBajar, { passive: true });
    alBajar();
    return () => {
      window.removeEventListener("scroll", alBajar);
      document.body.classList.remove("con-scroll");
    };
  }, [pathname]);

  // los elementos con data-revelar aparecen al llegar a ellos (se busca de nuevo en cada pagina y cuando cambia el contenido)
  useEffect(() => {
    function buscar() {
      document.querySelectorAll("[data-revelar]:not(.visible)").forEach((e) => observador.observe(e));
    }
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("visible");
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    buscar();
    // los datos llegan despues del backend, por eso se vuelve a buscar un momento
    const reloj = setInterval(buscar, 600);
    return () => {
      clearInterval(reloj);
      observador.disconnect();
    };
  }, [pathname]);

  // luz dentro de la tarjeta sobre la que esta el mouse (en celular no se activa)
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    function moverMouse(e) {
      const tarjeta = e.target.closest(".corte, .tarjeta, .inicio-ritual");
      if (!tarjeta) return;
      const caja = tarjeta.getBoundingClientRect();
      tarjeta.style.setProperty("--mx", e.clientX - caja.left + "px");
      tarjeta.style.setProperty("--my", e.clientY - caja.top + "px");
    }
    window.addEventListener("mousemove", moverMouse);
    return () => window.removeEventListener("mousemove", moverMouse);
  }, []);

  return (
    <>
      <div className="barra-progreso" ref={barra} />
      <button
        className={`btn-subir ${mostrarSubir ? "visible" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Volver arriba"
      >
        ↑
      </button>
    </>
  );
}
