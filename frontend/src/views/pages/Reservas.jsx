//req 3 crear y editar reservas (crud), req 6 valida servicio, fecha y hora (el backend vuelve a validar)
import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useAuth, ROLES } from "../../controllers/AuthContext";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { hoyTexto, linkWhatsApp, moneda } from "../../controllers/formato";
import { mensajeError, urlImagen } from "../../api/cliente";
import { listarServicios } from "../../models/servicioModel";
import { horasDisponibles, leerEstadoLocal } from "../../models/horarioModel";
import { leerPromocion } from "../../models/promocionModel";
import { crearReserva, editarReserva, misReservas } from "../../models/reservaModel";

export default function Reservas() {
  const { usuario, tieneRol } = useAuth();
  const { c } = useContenido();
  const [params] = useSearchParams();
  const loc = useLocation();
  const editarId = params.get("editar");
  const idPromo = !editarId ? params.get("promo") : null;

  const servicios = useDatos(listarServicios).datos || [];
  const estadoLocal = useDatos(leerEstadoLocal).datos;
  // promocion elegida (solo en reservas nuevas): viene de /reservas?promo=id
  const promoPedida = useDatos(
    () => (idPromo ? leerPromocion(idPromo).catch(() => null) : Promise.resolve(null)),
    [idPromo],
  ).datos;
  const promoVigente = promoPedida && promoPedida.estado === "vigente" ? promoPedida : null;
  // al editar se busca la cita en las del cliente
  const citas =
    useDatos(
      () => (editarId && tieneRol(ROLES.CLIENTE) ? misReservas() : Promise.resolve([])),
      [editarId, usuario],
    ).datos || [];
  const previa = editarId ? citas.find((r) => String(r.id) === editarId) : null;

  const [paso, setPaso] = useState(1);
  const [datos, setDatos] = useState({
    servicio_id: Number(params.get("servicio")) || "",
    fecha: "",
    hora: "",
    nota: "",
  });
  const [error, setError] = useState("");
  const [listo, setListo] = useState(null);
  const horas =
    useDatos(
      () => (datos.fecha ? horasDisponibles(datos.fecha, editarId || 0) : Promise.resolve([])),
      [datos.fecha, editarId],
    ).datos || [];

  // se rellenan los datos cuando llega la cita a editar o la promocion
  useEffect(() => {
    if (previa)
      setDatos({
        servicio_id: previa.servicio_id,
        fecha: String(previa.fecha).slice(0, 10),
        hora: previa.hora,
        nota: previa.nota || "",
      });
  }, [previa?.id]);
  useEffect(() => {
    if (promoVigente) setDatos((d) => ({ ...d, servicio_id: promoVigente.servicio_id }));
  }, [promoVigente?.id]);

  if (!usuario) {
    return (
      <section className="seccion">
        <div className="caja-auth tarjeta centrado">
          <h2>Reserva tu cita</h2>
          <p>Para reservar necesitas una cuenta de cliente. Es rápido y gratis.</p>
          <Link to="/login" state={{ from: loc.pathname + loc.search }} className="btn primario">
            Ingresar o crear cuenta
          </Link>
          <p style={{ marginTop: "1rem" }}>
            {c.texto_presencial} Escríbenos por{" "}
            <a href={linkWhatsApp(c.whatsapp)} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            .
          </p>
        </div>
      </section>
    );
  }
  if (!tieneRol(ROLES.CLIENTE)) {
    return (
      <section className="seccion">
        <div className="caja-auth tarjeta centrado">
          <p>Las reservas las hacen los clientes. Gestiona las citas desde el panel.</p>
          <Link to="/panel" className="btn primario">
            Ir al panel
          </Link>
        </div>
      </section>
    );
  }

  const servicio = servicios.find((s) => s.id === Number(datos.servicio_id));
  // la promocion solo se aplica si el servicio elegido es el de la promocion
  const promo = promoVigente && datos.servicio_id === promoVigente.servicio_id ? promoVigente : null;
  const set = (cambios) => setDatos({ ...datos, ...cambios });

  function siguiente() {
    if (paso === 1) {
      if (!datos.servicio_id) return setError("Elige un servicio.");
      setError("");
      return setPaso(2);
    }
    if (!datos.fecha) return setError("Elige una fecha.");
    if (!datos.hora) return setError("Elige una hora disponible.");
    setError("");
    setPaso(3);
  }

  async function confirmar() {
    try {
      const cuerpo = {
        servicio_id: datos.servicio_id,
        fecha: datos.fecha,
        hora: datos.hora,
        nota: datos.nota,
      };
      if (editarId) await editarReserva(editarId, cuerpo);
      else await crearReserva({ ...cuerpo, promocion_id: promo ? promo.id : undefined });
      setListo({ servicio: servicio.nombre, fecha: datos.fecha, hora: datos.hora });
    } catch (fallo) {
      setError(mensajeError(fallo));
    }
  }

  if (listo) {
    const mensaje = `Hola, reservé ${listo.servicio} el ${listo.fecha} a las ${listo.hora}. Soy ${usuario.nombre}.`;
    return (
      <section className="seccion">
        <div className="caja-auth tarjeta centrado">
          <span className="etiqueta">Listo</span>
          <h2>¡Cita {editarId ? "actualizada" : "registrada"}!</h2>
          <p>
            {listo.servicio} · {listo.fecha} · {listo.hora}. La barbería la confirmará pronto.
          </p>
          <div className="fila-botones" style={{ justifyContent: "center" }}>
            <Link to="/mis-reservas" className="btn primario">
              Ver mis citas
            </Link>
            <a className="btn" href={linkWhatsApp(c.whatsapp, mensaje)} target="_blank" rel="noreferrer">
              Avisar por WhatsApp
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="seccion">
      <div className="contenedor" style={{ maxWidth: 820 }}>
        <div className="titulo-seccion centrado">
          <span className="etiqueta">{editarId ? "Editar cita" : "Reservas"}</span>
          <h1>{editarId ? "Cambia tu cita" : "Reserva tu cita"}</h1>
          <p>Atención: {estadoLocal ? estadoLocal.texto_horario : ""}</p>
        </div>
        {promo && (
          <div className="aviso info">
            Promoción aplicada: <b>{promo.titulo}</b> · {moneda(c)} {promo.precio_promo} (precio normal{" "}
            {moneda(c)} {promo.precio_normal}) · Quedan {promo.stock_restante}
          </div>
        )}
        {idPromo && promoPedida !== undefined && !promoVigente && promoPedida !== null && (
          <div className="aviso error">Esa promoción ya no está disponible.</div>
        )}
        {promoVigente && !promo && (
          <div className="aviso">Cambiaste de servicio, así que la promoción ya no se aplica.</div>
        )}
        <div className="pasos">
          {["1 · Servicio", "2 · Fecha y hora", "3 · Confirmar"].map((t, i) => (
            <span key={t} className={`paso ${paso === i + 1 ? "activo" : ""}`}>
              {t}
            </span>
          ))}
        </div>
        <div className="tarjeta">
          {paso === 1 && (
            <>
              <h3>Elige un servicio</h3>
              <div className="opciones-servicio">
                {servicios.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={`opcion-servicio ${datos.servicio_id === s.id ? "activo" : ""}`}
                    onClick={() => set({ servicio_id: s.id })}
                  >
                    <img src={urlImagen(s.imagen)} alt="" />
                    <span>
                      {s.nombre}
                      <small>
                        {moneda(c)} {s.precio} · {s.duracion_min} min
                      </small>
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
          {paso === 2 && (
            <>
              <div className="campo">
                <label htmlFor="fecha">Fecha</label>
                <input
                  id="fecha"
                  type="date"
                  min={hoyTexto()}
                  value={datos.fecha}
                  onChange={(e) => set({ fecha: e.target.value, hora: "" })}
                />
              </div>
              {datos.fecha &&
                (horas.length ? (
                  <div className="campo">
                    <label>Hora disponible</label>
                    <div className="horas">
                      {horas.map((h) => (
                        <button
                          type="button"
                          key={h.hora}
                          disabled={!h.libre}
                          className={`hora ${datos.hora === h.hora ? "activo" : ""}`}
                          onClick={() => set({ hora: h.hora })}
                        >
                          {h.hora}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="aviso">Ese día no hay atención. Elige otra fecha.</div>
                ))}
              <div className="campo">
                <label htmlFor="nota">Nota para el barbero (opcional)</label>
                <textarea
                  id="nota"
                  maxLength={200}
                  value={datos.nota}
                  onChange={(e) => set({ nota: e.target.value })}
                  placeholder="Ej: quiero el fade bajo, con líneas"
                />
              </div>
            </>
          )}
          {paso === 3 && servicio && (
            <div className="resumen">
              <h3>Confirma tu reserva</h3>
              <dl>
                <dt>Servicio</dt>
                <dd>{servicio.nombre}</dd>
                <dt>Fecha</dt>
                <dd>{datos.fecha}</dd>
                <dt>Hora</dt>
                <dd>{datos.hora}</dd>
                <dt>Duración</dt>
                <dd>~{servicio.duracion_min} min</dd>
                <dt>Precio</dt>
                <dd className="precio">
                  {moneda(c)}{" "}
                  {promo
                    ? promo.precio_promo
                    : previa?.promocion_id && previa.servicio_id === servicio.id
                      ? previa.precio
                      : servicio.precio}
                </dd>
                {datos.nota && (
                  <>
                    <dt>Nota</dt>
                    <dd>{datos.nota}</dd>
                  </>
                )}
              </dl>
            </div>
          )}
          {error && <div className="aviso error">{error}</div>}
          <div className="fila-botones" style={{ justifyContent: "space-between", marginTop: "1.2rem" }}>
            {paso > 1 ? (
              <button
                className="btn"
                onClick={() => {
                  setError("");
                  setPaso(paso - 1);
                }}
              >
                ← Atrás
              </button>
            ) : (
              <span />
            )}
            {paso < 3 ? (
              <button className="btn primario" onClick={siguiente}>
                Siguiente →
              </button>
            ) : (
              <button className="btn primario" onClick={confirmar}>
                {editarId ? "Guardar cambios" : "Confirmar reserva"}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
