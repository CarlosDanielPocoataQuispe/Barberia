//req 3 crud de servicios con eliminacion logica (baja). el dueño elige foto, orden, si es destacado y si se muestra
//req 6 validaciones simples (el backend las repite)
import { useState } from "react";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { moneda } from "../../controllers/formato";
import {
  listarTodosServicios,
  listarTodasCategorias,
  crearServicio,
  editarServicio,
  borrarServicio,
} from "../../models/servicioModel";
import SubirImagen from "../components/SubirImagen";
import Mensaje from "../components/Mensaje";

const VACIO = {
  categoria_id: "",
  nombre: "",
  descripcion: "",
  precio: "",
  duracion_min: 30,
  imagen: "",
  orden: 0,
  destacado: 0,
  visible: 1,
};

export default function TabServicios() {
  const { c } = useContenido();
  const { datos, recargar } = useDatos(listarTodosServicios);
  const categorias = useDatos(listarTodasCategorias).datos || [];
  const { mensaje, ejecutar } = useAccion(recargar);
  const [f, setF] = useState(VACIO);
  const [error, setError] = useState("");
  const cambiar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });
  const marcar = (campo) => (e) => setF({ ...f, [campo]: e.target.checked ? 1 : 0 });

  async function guardar(e) {
    e.preventDefault();
    if (f.nombre.trim().length < 3) return setError("El nombre debe tener al menos 3 letras.");
    if (!f.categoria_id) return setError("Elige una categoría.");
    if (!(Number(f.precio) > 0)) return setError("El precio debe ser mayor a 0.");
    setError("");
    const cuerpo = {
      categoria_id: Number(f.categoria_id),
      nombre: f.nombre.trim(),
      descripcion: f.descripcion,
      precio: Number(f.precio),
      duracion_min: Number(f.duracion_min),
      imagen: f.imagen,
      orden: Number(f.orden),
      destacado: f.destacado,
      visible: f.visible,
    };
    const respuesta = await ejecutar(
      () => (f.id ? editarServicio(f.id, cuerpo) : crearServicio(cuerpo)),
      "Servicio guardado",
    );
    if (respuesta) setF(VACIO);
  }

  return (
    <>
      <Mensaje mensaje={mensaje} />
      <form className="tarjeta" onSubmit={guardar} noValidate style={{ marginBottom: "1.5rem" }}>
        <h3>{f.id ? "Editar servicio" : "Nuevo servicio"}</h3>
        {error && <div className="aviso error">{error}</div>}
        <div className="formulario-doble">
          <div className="campo">
            <label>Nombre</label>
            <input value={f.nombre} onChange={cambiar("nombre")} />
          </div>
          <div className="campo">
            <label>Categoría</label>
            <select value={f.categoria_id} onChange={cambiar("categoria_id")}>
              <option value="">Elige...</option>
              {categorias.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label>Precio ({moneda(c)})</label>
            <input type="number" min="1" step="0.5" value={f.precio} onChange={cambiar("precio")} />
          </div>
          <div className="campo">
            <label>Duración (min)</label>
            <input type="number" value={f.duracion_min} onChange={cambiar("duracion_min")} />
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
        <div className="fila-botones" style={{ marginBottom: "1rem" }}>
          <label>
            <input type="checkbox" checked={!!f.destacado} onChange={marcar("destacado")} /> Destacado en el
            inicio
          </label>
          <label>
            <input type="checkbox" checked={!!f.visible} onChange={marcar("visible")} /> Visible para los
            clientes
          </label>
        </div>
        <div className="fila-botones">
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
              <th>Servicio</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Duración</th>
              <th>Destacado</th>
              <th>Visible</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(datos || []).map((s) => (
              <tr key={s.id}>
                <td>{s.orden}</td>
                <td>{s.nombre}</td>
                <td>{s.categoria}</td>
                <td>
                  {moneda(c)} {s.precio}
                </td>
                <td>{s.duracion_min} min</td>
                <td>{s.destacado ? "Sí" : "No"}</td>
                <td>{s.visible ? "Sí" : "No"}</td>
                <td className="celda-botones">
                  <button
                    className="btn chico"
                    onClick={() => {
                      setF({ ...s, descripcion: s.descripcion || "", imagen: s.imagen || "" });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    Editar
                  </button>
                  <button
                    className="btn chico peligro"
                    onClick={() => {
                      if (confirm(`¿Dar de baja "${s.nombre}"?`)) ejecutar(() => borrarServicio(s.id));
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
