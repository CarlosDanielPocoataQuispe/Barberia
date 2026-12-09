//req 3 clientes: busqueda, historial, fidelidad, ajuste de visitas y canje (tambien para clientes sin cuenta)
import { useState } from "react";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { fechaCorta, moneda } from "../../controllers/formato";
import { buscarClientes, historialCliente, editarCliente } from "../../models/clienteModel";
import { resumenCliente, crearAjuste, canjearPorCliente } from "../../models/fidelidadModel";
import Mensaje from "../components/Mensaje";

export default function TabClientes() {
  const { c } = useContenido();
  const [q, setQ] = useState("");
  const lista = useDatos(() => buscarClientes(q), [q]).datos || [];
  const [id, setId] = useState(null);
  const historial = useDatos(() => (id ? historialCliente(id) : Promise.resolve(null)), [id]);
  const fidelidad = useDatos(() => (id ? resumenCliente(id) : Promise.resolve(null)), [id]);
  const recargarTodo = async () => {
    await historial.recargar();
    await fidelidad.recargar();
  };
  const { mensaje, ejecutar } = useAccion(recargarTodo);
  const [ajuste, setAjuste] = useState({ visitas: "", motivo: "" });
  const m = moneda(c);
  const resumen = fidelidad.datos;

  return (
    <>
      <div className="barra-herramientas">
        <div className="campo">
          <label>Buscar por nombre o celular</label>
          <input value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Celular</th>
              <th>Cuenta</th>
              <th>Atenciones</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lista.map((x) => (
              <tr key={x.id}>
                <td>{x.nombre}</td>
                <td>{x.celular}</td>
                <td>{x.usuario_id ? x.correo : "Sin cuenta (presencial)"}</td>
                <td>{x.atenciones}</td>
                <td>
                  <button className="btn chico" onClick={() => setId(x.id)}>
                    Ver detalle
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {id && historial.datos && (
        <div className="tarjeta" style={{ marginTop: "1.5rem" }}>
          <h3>
            {historial.datos.cliente.nombre} · {historial.datos.cliente.celular}
          </h3>
          <Mensaje mensaje={mensaje} />
          <button
            className="btn chico"
            onClick={() => {
              const nombre = prompt("Nombre del cliente", historial.datos.cliente.nombre);
              if (nombre) ejecutar(() => editarCliente(id, { nombre }));
            }}
          >
            Cambiar nombre
          </button>

          {resumen && resumen.activo === 1 && (
            <>
              <h3 style={{ marginTop: "1.5rem" }}>Fidelidad</h3>
              <p>
                {resumen.visitas} visita(s) válida(s) · {resumen.progreso} de {resumen.visitas_por_premio} ·
                premios disponibles: {resumen.disponibles} · crédito: {m} {resumen.credito}
              </p>
              {resumen.opciones.length > 0 && !resumen.canje_pendiente && (
                <div className="fila-botones">
                  {resumen.opciones.map((o) => (
                    <button
                      key={o.servicio_id}
                      className={`btn chico ${o.recomendado ? "primario" : ""}`}
                      onClick={() => {
                        if (
                          confirm(`¿Solicitar canje de ${o.nombre}? Luego apruébalo en la pestaña Fidelidad.`)
                        )
                          ejecutar(() => canjearPorCliente(id, o.servicio_id));
                      }}
                    >
                      Canjear {o.nombre}
                    </button>
                  ))}
                </div>
              )}
              <div className="formulario-doble" style={{ marginTop: "1rem" }}>
                <div className="campo">
                  <label>Ajustar visitas (+ o -)</label>
                  <input
                    type="number"
                    value={ajuste.visitas}
                    onChange={(e) => setAjuste({ ...ajuste, visitas: e.target.value })}
                  />
                </div>
                <div className="campo">
                  <label>Motivo (ej: tarjeta de papel)</label>
                  <input
                    value={ajuste.motivo}
                    onChange={(e) => setAjuste({ ...ajuste, motivo: e.target.value })}
                  />
                </div>
                <div className="campo">
                  <label>&nbsp;</label>
                  <button
                    className="btn"
                    onClick={async () => {
                      const r = await ejecutar(() =>
                        crearAjuste({
                          cliente_id: id,
                          visitas: Number(ajuste.visitas),
                          motivo: ajuste.motivo,
                        }),
                      );
                      if (r) setAjuste({ visitas: "", motivo: "" });
                    }}
                  >
                    Guardar ajuste
                  </button>
                </div>
              </div>
            </>
          )}

          <h3 style={{ marginTop: "1.5rem" }}>Historial</h3>
          <div className="tabla-scroll">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Servicio</th>
                  <th>Precio</th>
                  <th>Estado</th>
                  <th>Origen</th>
                  <th>Pago</th>
                </tr>
              </thead>
              <tbody>
                {historial.datos.reservas.map((r) => (
                  <tr key={r.id}>
                    <td>
                      {fechaCorta(r.fecha)} {r.hora}
                    </td>
                    <td>
                      {r.servicio}
                      {r.canje_id && <small> · canje</small>}
                    </td>
                    <td>
                      {m} {r.precio}
                    </td>
                    <td>{r.estado.replace("_", " ")}</td>
                    <td>{r.origen}</td>
                    <td>{r.pago_estado ? `${r.pago_estado} (${r.pago_metodo})` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
