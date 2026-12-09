//req 3 contenido del sitio: el dueño edita textos e imagenes de todas las paginas (se guardan en la base de datos)
import { useEffect, useState } from "react";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { useContenido } from "../../controllers/ContenidoContext";
import { leerContenidoEditable, guardarContenido } from "../../models/contenidoModel";
import SubirImagen from "../components/SubirImagen";
import Mensaje from "../components/Mensaje";

const GRUPOS = {
  negocio: "Datos del negocio",
  inicio: "Página de inicio",
  barbero: "El barbero",
  paginas: "Otras páginas",
};

export default function TabContenido() {
  const { recargar: recargarSitio } = useContenido();
  const { datos } = useDatos(leerContenidoEditable);
  const { mensaje, ejecutar } = useAccion(recargarSitio);
  const [valores, setValores] = useState({});

  // el formulario parte de los valores que hay en la base de datos
  useEffect(() => {
    if (datos) setValores(Object.fromEntries(datos.map((f) => [f.clave, f.valor ?? ""])));
  }, [datos]);

  if (!datos) return null;
  return (
    <>
      <p>Aquí cambias los textos y fotos que ven los clientes. Al guardar, el sitio se actualiza.</p>
      <Mensaje mensaje={mensaje} />
      {Object.entries(GRUPOS).map(([grupo, titulo]) => (
        <div className="tarjeta" key={grupo} style={{ marginBottom: "1.2rem" }}>
          <h3>{titulo}</h3>
          {datos
            .filter((f) => f.grupo === grupo)
            .map((f) =>
              f.tipo === "imagen" ? (
                <SubirImagen
                  key={f.clave}
                  etiqueta={f.etiqueta}
                  valor={valores[f.clave]}
                  onCambio={(url) => setValores({ ...valores, [f.clave]: url })}
                />
              ) : (
                <div className="campo" key={f.clave}>
                  <label>{f.etiqueta}</label>
                  {f.tipo === "parrafo" ? (
                    <textarea
                      value={valores[f.clave] ?? ""}
                      onChange={(e) => setValores({ ...valores, [f.clave]: e.target.value })}
                    />
                  ) : (
                    <input
                      value={valores[f.clave] ?? ""}
                      onChange={(e) => setValores({ ...valores, [f.clave]: e.target.value })}
                    />
                  )}
                </div>
              ),
            )}
        </div>
      ))}
      <button
        className="btn primario"
        onClick={() => ejecutar(() => guardarContenido(valores), "Contenido guardado")}
      >
        Guardar todo el contenido
      </button>
    </>
  );
}
