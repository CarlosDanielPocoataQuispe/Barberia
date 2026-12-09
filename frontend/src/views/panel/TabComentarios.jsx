//req 3 comentarios: el dueño elige cuales se muestran (visible) y puede eliminar (logico)
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { fechaCorta } from "../../controllers/formato";
import { todosComentarios, mostrarComentario, borrarComentario } from "../../models/comentarioModel";
import Mensaje from "../components/Mensaje";

export default function TabComentarios() {
  const { datos, recargar } = useDatos(todosComentarios);
  const { mensaje, ejecutar } = useAccion(recargar);
  return (
    <>
      <p>Los comentarios nuevos quedan ocultos hasta que los apruebes. Solo se muestran los visibles.</p>
      <Mensaje mensaje={mensaje} />
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Autor</th>
              <th>Comentario</th>
              <th>Se muestra</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(datos || []).map((x) => (
              <tr key={x.id}>
                <td>{fechaCorta(x.fecha)}</td>
                <td>{x.autor}</td>
                <td style={{ whiteSpace: "normal", minWidth: 240 }}>{x.texto}</td>
                <td>{x.visible ? "Sí" : "No (pendiente)"}</td>
                <td className="celda-botones">
                  <button
                    className={`btn chico ${x.visible ? "" : "primario"}`}
                    onClick={() => ejecutar(() => mostrarComentario(x.id, x.visible ? 0 : 1))}
                  >
                    {x.visible ? "Ocultar" : "Mostrar"}
                  </button>
                  <button
                    className="btn chico peligro"
                    onClick={() => {
                      if (confirm("¿Eliminar este comentario? (eliminación lógica)"))
                        ejecutar(() => borrarComentario(x.id));
                    }}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {datos && !datos.length && (
              <tr>
                <td colSpan="5">Todavía no hay comentarios.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
