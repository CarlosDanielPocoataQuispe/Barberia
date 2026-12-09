//req 3 historial del cliente: editar, cancelar, avisar su pago y confirmar que fue atendido
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { fechaCorta, hoyTexto, moneda } from "../../controllers/formato";
import { mensajeError } from "../../api/cliente";
import { misReservas, cancelarReserva, confirmarAtencion } from "../../models/reservaModel";
import { avisarPago } from "../../models/pagoModel";

const TEXTO_PAGO = {
  pendiente: "Pago avisado, esperando verificación",
  verificado: "Pago verificado",
  rechazado: "Pago rechazado, avísalo de nuevo",
};

export default function MisReservas() {
  const { c } = useContenido();
  const navigate = useNavigate();
  const { datos, recargar } = useDatos(misReservas);
  const lista = datos || [];
  const [pagando, setPagando] = useState(null); // id de la cita que esta avisando su pago
  const [pago, setPago] = useState({ metodo: "qr", referencia: "" });
  const [mensaje, setMensaje] = useState(null);

  // ejecuta una accion del backend y muestra el resultado
  async function ejecutar(accion, textoOk) {
    try {
      const respuesta = await accion();
      setMensaje({ tipo: "ok", texto: respuesta?.mensaje || textoOk });
      setPagando(null);
      recargar();
    } catch (fallo) {
      setMensaje({ tipo: "error", texto: mensajeError(fallo) });
    }
  }

  const atendidas = lista.filter((r) => r.estado === "atendida").length;
  const proxima = lista
    .filter(
      (r) => ["pendiente", "confirmada"].includes(r.estado) && String(r.fecha).slice(0, 10) >= hoyTexto(),
    )
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))[0];

  return (
    <section className="seccion">
      <div className="contenedor" style={{ maxWidth: 860 }}>
        <div className="titulo-seccion centrado">
          <span className="etiqueta">Historial</span>
          <h1>Mis citas</h1>
        </div>
        <div className="kpis">
          <div className="tarjeta kpi">
            <b>{atendidas}</b>Visitas atendidas
          </div>
          <div className="tarjeta kpi">
            <b>{proxima ? `${fechaCorta(proxima.fecha)} · ${proxima.hora}` : "—"}</b>Próxima cita
          </div>
        </div>
        {mensaje && <div className={`aviso ${mensaje.tipo}`}>{mensaje.texto}</div>}
        {!lista.length && (
          <div className="tarjeta centrado">
            <p>Aún no tienes citas.</p>
            <Link to="/reservas" className="btn primario">
              Reservar ahora
            </Link>
          </div>
        )}
        <div style={{ display: "grid", gap: "1rem" }}>
          {lista.map((r) => {
            const editable = ["pendiente", "confirmada"].includes(r.estado);
            const puedeAvisarPago =
              r.estado !== "cancelada" &&
              Number(r.precio) > 0 &&
              (!r.pago_estado || r.pago_estado === "rechazado");
            return (
              <div className="tarjeta" key={r.id}>
                <div className="reserva-item">
                  <div>
                    <h3 style={{ marginBottom: ".2rem" }}>{r.servicio}</h3>
                    <small style={{ color: "var(--color-texto-suave)" }}>
                      {fechaCorta(r.fecha)} · {r.hora} ·{" "}
                      {Number(r.precio) > 0 ? `${moneda(c)} ${r.precio}` : "Sin costo (canje)"}
                    </small>
                    {r.promocion && (
                      <div>
                        <small>Promoción: {r.promocion}</small>
                      </div>
                    )}
                    {r.pago_estado && (
                      <div>
                        <small>
                          {TEXTO_PAGO[r.pago_estado]} ({r.pago_metodo})
                        </small>
                      </div>
                    )}
                  </div>
                  <span className={`insignia ${r.estado}`}>{r.estado.replace("_", " ")}</span>
                  <div className="fila-botones">
                    {editable && (
                      <>
                        <button className="btn chico" onClick={() => navigate(`/reservas?editar=${r.id}`)}>
                          Editar
                        </button>
                        <button
                          className="btn chico peligro"
                          onClick={() => {
                            if (confirm("¿Cancelar esta cita?"))
                              ejecutar(() => cancelarReserva(r.id), "Cita cancelada");
                          }}
                        >
                          Cancelar
                        </button>
                      </>
                    )}
                    {puedeAvisarPago && (
                      <button
                        className="btn chico"
                        onClick={() => setPagando(pagando === r.id ? null : r.id)}
                      >
                        Avisar mi pago
                      </button>
                    )}
                    {r.estado === "atendida" && !r.confirmado_cliente && (
                      <button
                        className="btn chico primario"
                        onClick={() => ejecutar(() => confirmarAtencion(r.id), "Atención confirmada")}
                      >
                        Confirmar que me atendieron
                      </button>
                    )}
                  </div>
                </div>
                {pagando === r.id && (
                  <div className="formulario-doble" style={{ marginTop: "1rem" }}>
                    <div className="campo">
                      <label>Cómo pagaste</label>
                      <select
                        value={pago.metodo}
                        onChange={(e) => setPago({ ...pago, metodo: e.target.value })}
                      >
                        <option value="qr">QR</option>
                        <option value="transferencia">Transferencia</option>
                        <option value="deposito">Depósito</option>
                        <option value="whatsapp">Comprobante por WhatsApp</option>
                      </select>
                    </div>
                    <div className="campo">
                      <label>Número de operación o referencia</label>
                      <input
                        value={pago.referencia}
                        maxLength={100}
                        onChange={(e) => setPago({ ...pago, referencia: e.target.value })}
                      />
                    </div>
                    <div className="campo">
                      <label>&nbsp;</label>
                      <button
                        className="btn primario"
                        onClick={() =>
                          ejecutar(() => avisarPago({ reserva_id: r.id, ...pago }), "Pago avisado")
                        }
                      >
                        Enviar aviso de pago
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
