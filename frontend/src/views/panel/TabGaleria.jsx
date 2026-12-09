//req 3 galeria de fotos reales: el dueño sube fotos, cambia el orden, las oculta o las elimina (logico)
import { useState } from "react";
import { urlImagen } from "../../api/cliente";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { listarTodaGaleria, crearFoto, editarFoto, borrarFoto } from "../../models/galeriaModel";
import SubirImagen from "../components/SubirImagen";
import Mensaje from "../components/Mensaje";

export default function TabGaleria() {
  const { datos, recargar } = useDatos(listarTodaGaleria);
  const { mensaje, ejecutar } = useAccion(recargar);
  const [f, setF] = useState({ titulo: "", imagen: "", orden: 0 });
  const [error, setError] = useState("");

  async function agregar(e) {
    e.preventDefault();
    if (f.titulo.trim().length < 2) return setError("Escribe un título para la foto.");
    if (!f.imagen) return setError("Sube la foto primero.");
    setError("");
    const r = await ejecutar(
      () => crearFoto({ titulo: f.titulo.trim(), imagen: f.imagen, orden: Number(f.orden) }),
      "Foto agregada",
    );
    if (r) setF({ titulo: "", imagen: "", orden: 0 });
  }

  return (
    <>
      <Mensaje mensaje={mensaje} />
      <form className="tarjeta" onSubmit={agregar} noValidate style={{ marginBottom: "1.5rem" }}>
        <h3>Agregar foto</h3>
        {error && <div className="aviso error">{error}</div>}
        <div className="formulario-doble">
          <div className="campo">
            <label>Título</label>
            <input value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} />
          </div>
          <div className="campo">
            <label>Orden</label>
            <input type="number" value={f.orden} onChange={(e) => setF({ ...f, orden: e.target.value })} />
          </div>
        </div>
        <SubirImagen valor={f.imagen} onCambio={(url) => setF({ ...f, imagen: url })} etiqueta="Foto" />
        <button className="btn primario">Agregar a la galería</button>
      </form>

      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>Foto</th>
              <th>Título</th>
              <th>Orden</th>
              <th>Visible</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(datos || []).map((x) => (
              <tr key={x.id}>
                <td>
                  <img
                    src={urlImagen(x.imagen)}
                    alt={x.titulo}
                    style={{ width: 60, height: 60, objectFit: "cover" }}
                  />
                </td>
                <td>{x.titulo}</td>
                <td>{x.orden}</td>
                <td>{x.visible ? "Sí" : "No"}</td>
                <td className="celda-botones">
                  <button
                    className="btn chico"
                    onClick={() => {
                      const titulo = prompt("Título de la foto", x.titulo);
                      if (titulo) ejecutar(() => editarFoto(x.id, { titulo }));
                    }}
                  >
                    Cambiar título
                  </button>
                  <button
                    className="btn chico"
                    onClick={() => {
                      const orden = prompt("Número de orden", x.orden);
                      if (orden !== null && orden !== "")
                        ejecutar(() => editarFoto(x.id, { orden: Number(orden) }));
                    }}
                  >
                    Orden
                  </button>
                  <button
                    className="btn chico"
                    onClick={() => ejecutar(() => editarFoto(x.id, { visible: x.visible ? 0 : 1 }))}
                  >
                    {x.visible ? "Ocultar" : "Mostrar"}
                  </button>
                  <button
                    className="btn chico peligro"
                    onClick={() => {
                      if (confirm("¿Eliminar esta foto? (eliminación lógica)"))
                        ejecutar(() => borrarFoto(x.id));
                    }}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
