//req 3 horario de atencion por dia y bloqueo de fechas u horas
//req 6 validaciones: la apertura debe ser antes del cierre (el backend tambien lo revisa)
import { useEffect, useState } from "react";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { hoyTexto } from "../../controllers/formato";
import {
  leerHorarios,
  guardarHorarios,
  listarBloqueos,
  crearBloqueo,
  quitarBloqueo,
  horasDisponibles,
} from "../../models/horarioModel";
import Mensaje from "../components/Mensaje";

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default function TabHorarios() {
  const horario = useDatos(leerHorarios);
  const bloqueos = useDatos(listarBloqueos);
  const { mensaje, ejecutar } = useAccion();
  const [dias, setDias] = useState([]);
  const [intervalo, setIntervalo] = useState(30);
  const [b, setB] = useState({ fecha: "", hora: "", motivo: "" });
  const horasDelDia =
    useDatos(() => (b.fecha ? horasDisponibles(b.fecha) : Promise.resolve([])), [b.fecha]).datos || [];

  // cuando llegan los datos del backend se copian al formulario
  useEffect(() => {
    if (horario.datos) {
      setDias(horario.datos.dias);
      setIntervalo(horario.datos.intervalo_min);
    }
  }, [horario.datos]);

  const cambiarDia = (indice, campo, valor) =>
    setDias(dias.map((d, i) => (i === indice ? { ...d, [campo]: valor } : d)));

  return (
    <div className="graficos">
      <div className="tarjeta">
        <h3>Horario de atención</h3>
        <Mensaje mensaje={mensaje} />
        <div className="tabla-scroll">
          <table>
            <thead>
              <tr>
                <th>Día</th>
                <th>Atiende</th>
                <th>Abre</th>
                <th>Cierra</th>
              </tr>
            </thead>
            <tbody>
              {dias.map((d, i) => (
                <tr key={d.dia_semana}>
                  <td>{DIAS[d.dia_semana]}</td>
                  <td>
                    <input
                      type="checkbox"
                      checked={!!d.atiende}
                      onChange={(e) => cambiarDia(i, "atiende", e.target.checked ? 1 : 0)}
                    />
                  </td>
                  <td>
                    <input
                      type="time"
                      value={d.abre}
                      onChange={(e) => cambiarDia(i, "abre", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="time"
                      value={d.cierra}
                      onChange={(e) => cambiarDia(i, "cierra", e.target.value)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="campo" style={{ marginTop: "1rem" }}>
          <label>Minutos entre turnos</label>
          <select value={intervalo} onChange={(e) => setIntervalo(Number(e.target.value))}>
            {[15, 20, 30, 45, 60].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <button
          className="btn primario"
          onClick={() =>
            ejecutar(() => guardarHorarios({ dias, intervalo_min: intervalo }), "Horario guardado")
          }
        >
          Guardar horario
        </button>
      </div>

      <div className="tarjeta">
        <h3>Bloquear fechas u horas</h3>
        <div className="formulario-doble">
          <div className="campo">
            <label>Fecha</label>
            <input
              type="date"
              min={hoyTexto()}
              value={b.fecha}
              onChange={(e) => setB({ ...b, fecha: e.target.value, hora: "" })}
            />
          </div>
          <div className="campo">
            <label>Hora</label>
            <select value={b.hora} onChange={(e) => setB({ ...b, hora: e.target.value })}>
              <option value="">Todo el día</option>
              {horasDelDia.map((h) => (
                <option key={h.hora}>{h.hora}</option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label>Motivo</label>
            <input
              value={b.motivo}
              maxLength={150}
              onChange={(e) => setB({ ...b, motivo: e.target.value })}
            />
          </div>
        </div>
        <button
          className="btn"
          onClick={async () => {
            if (!b.fecha) return;
            const cuerpo = { fecha: b.fecha, motivo: b.motivo };
            if (b.hora) cuerpo.hora = b.hora;
            const r = await ejecutar(() => crearBloqueo(cuerpo), "Bloqueo creado");
            if (r) {
              setB({ fecha: "", hora: "", motivo: "" });
              bloqueos.recargar();
            }
          }}
        >
          Bloquear
        </button>
        <ul className="lista-info" style={{ marginTop: "1rem" }}>
          {(bloqueos.datos || []).map((x) => (
            <li key={x.id}>
              {String(x.fecha).slice(0, 10)} · {x.hora || "Todo el día"} {x.motivo && `· ${x.motivo}`}
              <button
                className="btn chico peligro"
                style={{ float: "right" }}
                onClick={async () => {
                  await ejecutar(() => quitarBloqueo(x.id));
                  bloqueos.recargar();
                }}
              >
                Quitar
              </button>
            </li>
          ))}
          {bloqueos.datos && !bloqueos.datos.length && <li>Sin bloqueos.</li>}
        </ul>
      </div>
    </div>
  );
}
