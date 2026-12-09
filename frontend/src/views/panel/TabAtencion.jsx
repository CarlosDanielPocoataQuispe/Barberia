//req 3 atencion presencial: sirve para clientes que no usan internet (se buscan por celular y suman fidelidad)
import { useState } from "react";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { hoyTexto, moneda } from "../../controllers/formato";
import { buscarClientes } from "../../models/clienteModel";
import { listarServicios } from "../../models/servicioModel";
import { horasDisponibles } from "../../models/horarioModel";
import { reservaPresencial } from "../../models/reservaModel";
import Mensaje from "../components/Mensaje";

export default function TabAtencion() {
  const { c } = useContenido();
  const servicios = useDatos(listarServicios).datos || [];
  const [q, setQ] = useState("");
  const encontrados =
    useDatos(() => (q.trim().length >= 2 ? buscarClientes(q) : Promise.resolve([])), [q]).datos || [];
  const [cliente, setCliente] = useState(null); // cliente elegido de la busqueda
  const [nuevo, setNuevo] = useState({ nombre: "", celular: "" });
  const [f, setF] = useState({
    servicio_id: "",
    modo: "ahora",
    fecha: hoyTexto(),
    hora: "",
    origen: "presencial",
    metodo: "efectivo",
  });
  const horas =
    useDatos(
      () => (f.modo === "agendar" && f.fecha ? horasDisponibles(f.fecha) : Promise.resolve([])),
      [f.modo, f.fecha],
    ).datos || [];
  const { mensaje, ejecutar } = useAccion();
  const cambiar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });

  async function registrar(e) {
    e.preventDefault();
    const cuerpo = { servicio_id: Number(f.servicio_id), modo: f.modo, origen: f.origen };
    if (cliente) cuerpo.cliente_id = cliente.id;
    else {
      cuerpo.nombre = nuevo.nombre;
      cuerpo.celular = nuevo.celular;
    }
    if (f.modo === "agendar") {
      cuerpo.fecha = f.fecha;
      cuerpo.hora = f.hora;
    } else if (f.metodo) cuerpo.metodo = f.metodo;
    const respuesta = await ejecutar(() => reservaPresencial(cuerpo));
    if (respuesta) {
      setCliente(null);
      setNuevo({ nombre: "", celular: "" });
      setQ("");
    }
  }

  return (
    <>
      <p>{c.texto_presencial}</p>
      <Mensaje mensaje={mensaje} />
      <form className="tarjeta" onSubmit={registrar} noValidate>
        <h3>Cliente</h3>
        {cliente ? (
          <p>
            <b>{cliente.nombre}</b> · {cliente.celular}{" "}
            <button type="button" className="btn chico" onClick={() => setCliente(null)}>
              Cambiar
            </button>
          </p>
        ) : (
          <>
            <div className="campo">
              <label>Buscar cliente por nombre o celular</label>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ej: 76543210" />
            </div>
            {encontrados.map((x) => (
              <button
                type="button"
                key={x.id}
                className="btn chico"
                style={{ margin: "0 .5rem .5rem 0" }}
                onClick={() => setCliente(x)}
              >
                {x.nombre} · {x.celular}
              </button>
            ))}
            <p>
              <small>Si no aparece, escribe sus datos para crearlo:</small>
            </p>
            <div className="formulario-doble">
              <div className="campo">
                <label>Nombre</label>
                <input
                  value={nuevo.nombre}
                  onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })}
                />
              </div>
              <div className="campo">
                <label>Celular</label>
                <input
                  value={nuevo.celular}
                  maxLength={8}
                  onChange={(e) => setNuevo({ ...nuevo, celular: e.target.value })}
                />
              </div>
            </div>
          </>
        )}

        <h3>Servicio</h3>
        <div className="formulario-doble">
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
            <label>¿Cuándo?</label>
            <select value={f.modo} onChange={cambiar("modo")}>
              <option value="ahora">Atendido ahora</option>
              <option value="agendar">Agendar una cita</option>
            </select>
          </div>
          {f.modo === "agendar" ? (
            <>
              <div className="campo">
                <label>Fecha</label>
                <input type="date" min={hoyTexto()} value={f.fecha} onChange={cambiar("fecha")} />
              </div>
              <div className="campo">
                <label>Hora</label>
                <select value={f.hora} onChange={cambiar("hora")}>
                  <option value="">Elige...</option>
                  {horas
                    .filter((h) => h.libre)
                    .map((h) => (
                      <option key={h.hora}>{h.hora}</option>
                    ))}
                </select>
              </div>
              <div className="campo">
                <label>Cómo agendó</label>
                <select value={f.origen} onChange={cambiar("origen")}>
                  <option value="presencial">En persona</option>
                  <option value="telefono">Por teléfono o WhatsApp</option>
                </select>
              </div>
            </>
          ) : (
            <div className="campo">
              <label>Cobro</label>
              <select value={f.metodo} onChange={cambiar("metodo")}>
                <option value="efectivo">Efectivo</option>
                <option value="qr">QR</option>
                <option value="transferencia">Transferencia</option>
                <option value="deposito">Depósito</option>
                <option value="">Cobrar después</option>
              </select>
            </div>
          )}
        </div>
        <button className="btn primario">
          {f.modo === "ahora" ? "Registrar atención" : "Registrar cita"}
        </button>
      </form>
    </>
  );
}
