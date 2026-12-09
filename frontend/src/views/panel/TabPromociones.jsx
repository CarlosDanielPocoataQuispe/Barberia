//req 3 crud de promociones con eliminacion logica. el dueño define ocasion, servicio, precio, stock y fecha limite
//req 6 validaciones (el backend revisa que el precio sea menor al normal y que las fechas esten bien)
import { useState } from "react";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { hoyTexto, moneda } from "../../controllers/formato";
import { listarTodosServicios } from "../../models/servicioModel";
import {
  todasPromociones,
  crearPromocion,
  editarPromocion,
  pausarPromocion,
  borrarPromocion,
} from "../../models/promocionModel";
import SubirImagen from "../components/SubirImagen";
import Mensaje from "../components/Mensaje";

const OCASIONES = [
  "Día del Padre",
  "Día del Hombre",
  "Cumpleaños",
  "Día del Niño",
  "Día de la Madre",
  "Navidad y Año Nuevo",
  "Otra",
];
const CLASE_ESTADO = {
  vigente: "atendida",
  "por empezar": "confirmada",
  pausada: "pendiente",
  vencida: "cancelada",
  agotada: "cancelada",
};

export default function TabPromociones() {
  const { c } = useContenido();
  const { datos, recargar } = useDatos(todasPromociones);
  const servicios = useDatos(listarTodosServicios).datos || [];
  const { mensaje, ejecutar } = useAccion(recargar);
  const VACIO = {
    ocasion: OCASIONES[0],
    titulo: "",
    descripcion: "",
    servicio_id: "",
    precio_promo: "",
    stock: 10,
    fecha_inicio: hoyTexto(),
    fecha_fin: "",
    imagen: "",
  };
  const [f, setF] = useState(VACIO);
  const [error, setError] = useState("");
  const cambiar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });
  const servicio = servicios.find((s) => s.id === Number(f.servicio_id));

  async function guardar(e) {
    e.preventDefault();
    if (f.titulo.trim().length < 3) return setError("Escribe un título (mínimo 3 letras).");
    if (!f.servicio_id) return setError("Elige el servicio.");
    if (!(Number(f.precio_promo) > 0)) return setError("El precio de la promoción debe ser mayor a 0.");
    if (!f.fecha_fin) return setError("Elige la fecha límite.");
    setError("");
    const cuerpo = {
      ocasion: f.ocasion,
      titulo: f.titulo.trim(),
      descripcion: f.descripcion || "",
      servicio_id: Number(f.servicio_id),
      precio_promo: Number(f.precio_promo),
      stock: Number(f.stock),
      fecha_inicio: String(f.fecha_inicio).slice(0, 10),
      fecha_fin: String(f.fecha_fin).slice(0, 10),
      imagen: f.imagen || "",
    };
    const respuesta = await ejecutar(
      () => (f.id ? editarPromocion(f.id, cuerpo) : crearPromocion(cuerpo)),
      "Promoción guardada",
    );
    if (respuesta) setF(VACIO);
  }

  return (
    <>
      <Mensaje mensaje={mensaje} />
      <form className="tarjeta" onSubmit={guardar} noValidate style={{ marginBottom: "1.5rem" }}>
        <h3>{f.id ? "Editar promoción" : "Nueva promoción"}</h3>
        {error && <div className="aviso error">{error}</div>}
        <div className="formulario-doble">
          <div className="campo">
            <label>Ocasión</label>
            <select value={f.ocasion} onChange={cambiar("ocasion")}>
              {OCASIONES.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label>Título</label>
            <input value={f.titulo} onChange={cambiar("titulo")} placeholder="Ej: Promo Día del Padre" />
          </div>
          <div className="campo">
            <label>Servicio</label>
            <select value={f.servicio_id} onChange={cambiar("servicio_id")}>
              <option value="">Elige...</option>
              {servicios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre} ({moneda(c)} {s.precio})
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label>Precio de la promoción ({moneda(c)})</label>
            <input
              type="number"
              min="1"
              step="0.5"
              value={f.precio_promo}
              onChange={cambiar("precio_promo")}
            />
            {servicio && (
              <small>
                Precio normal: {moneda(c)} {servicio.precio}
              </small>
            )}
          </div>
          <div className="campo">
            <label>Stock (cuántas se pueden usar)</label>
            <input type="number" min="1" value={f.stock} onChange={cambiar("stock")} />
          </div>
          <div className="campo">
            <label>Desde</label>
            <input
              type="date"
              value={String(f.fecha_inicio).slice(0, 10)}
              onChange={cambiar("fecha_inicio")}
            />
          </div>
          <div className="campo">
            <label>Fecha límite</label>
            <input
              type="date"
              min={String(f.fecha_inicio).slice(0, 10)}
              value={String(f.fecha_fin).slice(0, 10)}
              onChange={cambiar("fecha_fin")}
            />
          </div>
        </div>
        <div className="campo">
          <label>Descripción (opcional)</label>
          <input value={f.descripcion || ""} maxLength={200} onChange={cambiar("descripcion")} />
        </div>
        <SubirImagen valor={f.imagen} onCambio={(url) => setF({ ...f, imagen: url })} />
        <div className="fila-botones">
          <button className="btn primario">{f.id ? "Guardar cambios" : "Crear promoción"}</button>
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
              <th>Promoción</th>
              <th>Servicio</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Vigencia</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(datos || []).map((p) => (
              <tr key={p.id}>
                <td>
                  {p.titulo}
                  <small> · {p.ocasion}</small>
                </td>
                <td>{p.servicio}</td>
                <td>
                  <s>{p.precio_normal}</s> {moneda(c)} {p.precio_promo}
                </td>
                <td>
                  {p.stock_restante} de {p.stock} <small>(usadas: {p.canjeadas})</small>
                </td>
                <td>
                  {String(p.fecha_inicio).slice(0, 10)} → {String(p.fecha_fin).slice(0, 10)}
                </td>
                <td>
                  <span className={`insignia ${CLASE_ESTADO[p.estado]}`}>{p.estado}</span>
                </td>
                <td className="celda-botones">
                  <button
                    className="btn chico"
                    onClick={() => {
                      setF(p);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    Editar
                  </button>
                  <button
                    className="btn chico"
                    onClick={() => ejecutar(() => pausarPromocion(p.id, p.activa ? 0 : 1))}
                  >
                    {p.activa ? "Pausar" : "Activar"}
                  </button>
                  <button
                    className="btn chico peligro"
                    onClick={() => {
                      if (confirm(`¿Dar de baja "${p.titulo}"?`)) ejecutar(() => borrarPromocion(p.id));
                    }}
                  >
                    Baja
                  </button>
                </td>
              </tr>
            ))}
            {datos && !datos.length && (
              <tr>
                <td colSpan="7">Todavía no hay promociones. Crea la primera arriba.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
