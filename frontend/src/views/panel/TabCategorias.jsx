//req 3 crud de categorias de servicios con eliminacion logica. se muestran en el inicio y en el catalogo
import { useState } from "react";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import {
  listarTodasCategorias,
  crearCategoria,
  editarCategoria,
  borrarCategoria,
} from "../../models/servicioModel";
import SubirImagen from "../components/SubirImagen";
import Mensaje from "../components/Mensaje";

const VACIO = { nombre: "", descripcion: "", imagen: "", orden: 0, visible: 1 };

export default function TabCategorias() {
  const { datos, recargar } = useDatos(listarTodasCategorias);
  const { mensaje, ejecutar } = useAccion(recargar);
  const [f, setF] = useState(VACIO);
  const [error, setError] = useState("");
  const cambiar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });

  async function guardar(e) {
    e.preventDefault();
    if (f.nombre.trim().length < 2) return setError("Escribe el nombre de la categoría.");
    setError("");
    const cuerpo = {
      nombre: f.nombre.trim(),
      descripcion: f.descripcion,
      imagen: f.imagen,
      orden: Number(f.orden),
      visible: f.visible,
    };
    const respuesta = await ejecutar(
      () => (f.id ? editarCategoria(f.id, cuerpo) : crearCategoria(cuerpo)),
      "Categoría guardada",
    );
    if (respuesta) setF(VACIO);
  }

  return (
    <>
      <Mensaje mensaje={mensaje} />
      <form className="tarjeta" onSubmit={guardar} noValidate style={{ marginBottom: "1.5rem" }}>
        <h3>{f.id ? "Editar categoría" : "Nueva categoría"}</h3>
        {error && <div className="aviso error">{error}</div>}
        <div className="formulario-doble">
          <div className="campo">
            <label>Nombre</label>
            <input value={f.nombre} onChange={cambiar("nombre")} />
          </div>
          <div className="campo">
            <label>Orden</label>
            <input type="number" value={f.orden} onChange={cambiar("orden")} />
          </div>
        </div>
        <div className="campo">
          <label>Descripción</label>
          <input value={f.descripcion || ""} maxLength={200} onChange={cambiar("descripcion")} />
        </div>
        <SubirImagen valor={f.imagen} onCambio={(url) => setF({ ...f, imagen: url })} />
        <label>
          <input
            type="checkbox"
            checked={!!f.visible}
            onChange={(e) => setF({ ...f, visible: e.target.checked ? 1 : 0 })}
          />{" "}
          Visible
        </label>
        <div className="fila-botones" style={{ marginTop: "1rem" }}>
          <button className="btn primario">{f.id ? "Guardar cambios" : "Agregar"}</button>
          {f.id && (
            <button type="button" className="btn" onClick={() => setF(VACIO)}>
              Cancelar edición
            </button>
          )}
        </div>
      </form>
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>Orden</th>
              <th>Categoría</th>
              <th>Descripción</th>
              <th>Visible</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(datos || []).map((g) => (
              <tr key={g.id}>
                <td>{g.orden}</td>
                <td>{g.nombre}</td>
                <td>{g.descripcion}</td>
                <td>{g.visible ? "Sí" : "No"}</td>
                <td className="celda-botones">
                  <button
                    className="btn chico"
                    onClick={() => {
                      setF({ ...g, descripcion: g.descripcion || "", imagen: g.imagen || "" });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    Editar
                  </button>
                  <button
                    className="btn chico peligro"
                    onClick={() => {
                      if (confirm(`¿Dar de baja "${g.nombre}"?`)) ejecutar(() => borrarCategoria(g.id));
                    }}
                  >
                    Baja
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
