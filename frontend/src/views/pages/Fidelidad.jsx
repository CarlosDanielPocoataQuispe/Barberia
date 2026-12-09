//req 3 programa de fidelidad: reglas visibles para todos y avance personal del cliente
//los calculos (visitas validas, premios, canjes) los hace el backend
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth, ROLES } from "../../controllers/AuthContext";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { fechaCorta, moneda } from "../../controllers/formato";
import { mensajeError } from "../../api/cliente";
import { leerReglasPublicas, miResumen, solicitarCanje, cancelarCanje } from "../../models/fidelidadModel";

export default function Fidelidad() {
  const { usuario, tieneRol } = useAuth();
  const { c } = useContenido();
  const reglas = useDatos(leerReglasPublicas).datos;
  const { datos: resumen, recargar } = useDatos(
    () => (tieneRol(ROLES.CLIENTE) ? miResumen() : Promise.resolve(null)),
    [usuario],
  );
  const [mensaje, setMensaje] = useState(null);

  async function ejecutar(accion) {
    try {
      const respuesta = await accion();
      setMensaje({ tipo: "ok", texto: respuesta.mensaje });
      recargar();
    } catch (fallo) {
      setMensaje({ tipo: "error", texto: mensajeError(fallo) });
    }
  }

  const m = moneda(c);
  if (!reglas) return null;
  return (
    <section className="seccion">
      <div className="contenedor" style={{ maxWidth: 900 }}>
        <div className="titulo-seccion centrado">
          <span className="etiqueta">Premios</span>
          <h1>{reglas.reglas.titulo}</h1>
          <p>
            Cada {reglas.reglas.visitas_por_premio} atenciones pagadas ganas un premio. Aquí ves cómo funciona
            y tu avance.
          </p>
        </div>
        {mensaje && <div className={`aviso ${mensaje.tipo}`}>{mensaje.texto}</div>}

        {/* avance personal (solo clientes) */}
        {!usuario && (
          <div className="tarjeta centrado">
            <p>Inicia sesión para ver tus visitas y tus premios.</p>
            <Link to="/login" state={{ from: "/fidelidad" }} className="btn primario">
              Ingresar o crear cuenta
            </Link>
          </div>
        )}
        {usuario && !tieneRol(ROLES.CLIENTE) && (
          <div className="tarjeta centrado">
            <p>Las reglas y los canjes se administran desde el panel (pestaña Fidelidad).</p>
          </div>
        )}
        {resumen && resumen.activo === 1 && (
          <>
            <div className="tarjeta">
              <h3>
                {resumen.visitas} visita(s) válida(s) · {resumen.progreso} de {resumen.visitas_por_premio}{" "}
                para tu próximo premio
              </h3>
              <div className="fuerza">
                <i
                  className="fuerte"
                  style={{ width: `${(resumen.progreso / resumen.visitas_por_premio) * 100}%` }}
                />
              </div>
              <p>Te faltan {resumen.faltan} visita(s).</p>
            </div>

            <div className="graficos" style={{ marginTop: "1.2rem" }}>
              <div className="tarjeta">
                <h3>Mis premios</h3>
                {resumen.premios.length === 0 && <p>Todavía no tienes premios.</p>}
                {resumen.premios.map((p) => (
                  <p key={p.id}>
                    <b>{p.servicio}</b> · valor {m} {p.valor}
                    <br />
                    <small>
                      {p.estado === "disponible"
                        ? `Disponible, vence el ${fechaCorta(p.vence_en)}`
                        : p.estado.replace("_", " ")}
                    </small>
                  </p>
                ))}
                <p>
                  Crédito disponible:{" "}
                  <b>
                    {m} {resumen.credito}
                  </b>
                </p>
              </div>

              <div className="tarjeta">
                <h3>Canjear</h3>
                {resumen.canje_pendiente ? (
                  <>
                    <p>Tienes un canje solicitado. El dueño lo aprobará en la barbería.</p>
                    {resumen.canjes
                      .filter((k) => k.estado === "solicitado")
                      .map((k) => (
                        <button
                          key={k.id}
                          className="btn chico peligro"
                          onClick={() => ejecutar(() => cancelarCanje(k.id))}
                        >
                          Cancelar mi solicitud ({k.servicio})
                        </button>
                      ))}
                  </>
                ) : resumen.opciones.length === 0 ? (
                  <p>Todavía no te alcanza para ningún servicio.</p>
                ) : (
                  <>
                    <p>
                      Con tu crédito puedes canjear estos servicios. El recomendado es el de mayor valor que
                      te alcanza.
                    </p>
                    {resumen.opciones.map((o) => (
                      <div className="reserva-item" key={o.servicio_id} style={{ marginBottom: ".6rem" }}>
                        <span>
                          {o.nombre} · {m} {o.precio} {o.recomendado && <b>(recomendado)</b>}
                        </span>
                        <button
                          className={`btn chico ${o.recomendado ? "primario" : ""}`}
                          onClick={() => ejecutar(() => solicitarCanje(o.servicio_id))}
                        >
                          Solicitar canje
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

            <h3 style={{ marginTop: "2rem" }}>Mis atenciones y si cuentan</h3>
            <div className="tabla-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Servicio</th>
                    <th>Precio</th>
                    <th>¿Cuenta?</th>
                  </tr>
                </thead>
                <tbody>
                  {resumen.historial.map((h) => (
                    <tr key={h.id}>
                      <td>{fechaCorta(h.fecha)}</td>
                      <td>{h.servicio}</td>
                      <td>
                        {m} {h.precio}
                      </td>
                      <td>{h.cuenta ? "Sí" : h.motivo}</td>
                    </tr>
                  ))}
                  {!resumen.historial.length && (
                    <tr>
                      <td colSpan="4">Todavía no tienes atenciones.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {resumen.canjes.length > 0 && (
              <>
                <h3 style={{ marginTop: "2rem" }}>Mis canjes</h3>
                <div className="tabla-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Servicio</th>
                        <th>Estado</th>
                        <th>Nota</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resumen.canjes.map((k) => (
                        <tr key={k.id}>
                          <td>{k.servicio}</td>
                          <td>{k.estado}</td>
                          <td>{k.nota || ""}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}

        {/* reglas (las edita el dueño en el panel) */}
        <div className="tarjeta" style={{ marginTop: "2rem" }}>
          <h3>Reglas del programa</h3>
          <ul className="lista-reglas">
            {reglas.textos.map((t) => (
              <li key={t.id}>{t.texto}</li>
            ))}
          </ul>
          <p>
            <small>
              Vigencia de cada premio: {reglas.reglas.vigencia_meses} meses · Máximo acumulado:{" "}
              {reglas.reglas.maximo_acumulado === 0 ? "sin límite" : reglas.reglas.maximo_acumulado} · Si no
              confirmas una atención, se confirma sola a los {reglas.reglas.confirmar_dias} días.
            </small>
          </p>
        </div>
      </div>
    </section>
  );
}
