//req 3 reservas: confirmar, cobrar, verificar pagos avisados por los clientes, cancelar y eliminar (logico)
import { useState } from "react";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { fechaCorta, moneda } from "../../controllers/formato";
import {
  listarReservas,
  cambiarEstadoReserva,
  cancelarReserva,
  borrarReserva,
} from "../../models/reservaModel";
import { cobrar, verificarPago, rechazarPago } from "../../models/pagoModel";
import Mensaje from "../components/Mensaje";

export default function TabReservas() {
  const { c } = useContenido();
  const [periodo, setPeriodo] = useState("proximas");
  const [estado, setEstado] = useState("");
  const [metodo, setMetodo] = useState("efectivo");
  const { datos, recargar } = useDatos(() => listarReservas(periodo, estado), [periodo, estado]);
  const { mensaje, ejecutar } = useAccion(recargar);
  const lista = datos || [];

  return (
    <>
      <div className="barra-herramientas">
        <div className="campo">
          <label>Periodo</label>
          <select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
            <option value="hoy">Hoy</option>
            <option value="proximas">Próximas</option>
            <option value="semana">Esta semana</option>
            <option value="mes">Este mes</option>
            <option value="todo">Todo</option>
          </select>
        </div>
        <div className="campo">
          <label>Estado</label>
          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos</option>
            {["pendiente", "confirmada", "atendida", "cancelada", "no_vino"].map((e) => (
              <option key={e} value={e}>
                {e.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label>Método para cobrar</label>
          <select value={metodo} onChange={(e) => setMetodo(e.target.value)}>
            <option value="efectivo">Efectivo</option>
            <option value="qr">QR</option>
            <option value="transferencia">Transferencia</option>
            <option value="deposito">Depósito</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
        </div>
      </div>
      <Mensaje mensaje={mensaje} />
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Cliente</th>
              <th>Celular</th>
              <th>Servicio</th>
              <th>Precio</th>
              <th>Origen</th>
              <th>Estado</th>
              <th>Pago</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((r) => (
              <tr key={r.id}>
                <td>{fechaCorta(r.fecha)}</td>
                <td>{r.hora}</td>
                <td>{r.cliente}</td>
                <td>{r.celular}</td>
                <td>
                  {r.servicio}
                  {r.promocion && <small> · Promo: {r.promocion}</small>}
                </td>
                <td>
                  {moneda(c)} {r.precio}
                </td>
                <td>{r.origen}</td>
                <td>
                  <span className={`insignia ${r.estado === "no_vino" ? "cancelada" : r.estado}`}>
                    {r.estado.replace("_", " ")}
                  </span>
                </td>
                <td>
                  {r.pago_estado ? `${r.pago_estado} (${r.pago_metodo})` : "—"}
                  {r.pago_referencia && <small> · {r.pago_referencia}</small>}
                </td>
                <td className="celda-botones">
                  {r.estado === "pendiente" && (
                    <button
                      className="btn chico"
                      onClick={() => ejecutar(() => cambiarEstadoReserva(r.id, "confirmada"))}
                    >
                      Confirmar
                    </button>
                  )}
                  {r.pago_estado === "pendiente" && (
                    <>
                      <button
                        className="btn chico primario"
                        onClick={() => ejecutar(() => verificarPago(r.pago_id))}
                      >
                        Verificar pago
                      </button>
                      <button
                        className="btn chico peligro"
                        onClick={() => ejecutar(() => rechazarPago(r.pago_id))}
                      >
                        Rechazar pago
                      </button>
                    </>
                  )}
                  {["pendiente", "confirmada"].includes(r.estado) && r.pago_estado !== "pendiente" && (
                    <button
                      className="btn chico primario"
                      onClick={() => ejecutar(() => cobrar({ reserva_id: r.id, metodo }))}
                    >
                      Cobrar
                    </button>
                  )}
                  {["pendiente", "confirmada"].includes(r.estado) && (
                    <>
                      <button
                        className="btn chico"
                        onClick={() => ejecutar(() => cambiarEstadoReserva(r.id, "no_vino"))}
                      >
                        No vino
                      </button>
                      <button
                        className="btn chico peligro"
                        onClick={() => ejecutar(() => cancelarReserva(r.id))}
                      >
                        Cancelar
                      </button>
                    </>
                  )}
                  <button
                    className="btn chico peligro"
                    onClick={() => {
                      if (confirm("¿Eliminar esta reserva? (eliminación lógica)"))
                        ejecutar(() => borrarReserva(r.id));
                    }}
                  >
                    🗑
                  </button>
                </td>
              </tr>
            ))}
            {!lista.length && (
              <tr>
                <td colSpan="10">No hay reservas con ese filtro.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
