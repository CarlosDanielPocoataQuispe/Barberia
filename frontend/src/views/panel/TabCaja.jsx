//req 3 caja diaria: cobros verificados del dia por metodo y cierre de caja
import { useState } from "react";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { fechaCorta, hoyTexto, moneda } from "../../controllers/formato";
import { leerCaja, cerrarCaja, listarCierres } from "../../models/pagoModel";
import Mensaje from "../components/Mensaje";

export default function TabCaja() {
  const { c } = useContenido();
  const [fecha, setFecha] = useState(hoyTexto());
  const caja = useDatos(() => leerCaja(fecha), [fecha]);
  const cierres = useDatos(listarCierres);
  const { mensaje, ejecutar } = useAccion(async () => {
    await caja.recargar();
    await cierres.recargar();
  });
  const datos = caja.datos;
  const m = moneda(c);

  return (
    <>
      <div className="barra-herramientas">
        <div className="campo">
          <label>Fecha</label>
          <input type="date" value={fecha} max={hoyTexto()} onChange={(e) => setFecha(e.target.value)} />
        </div>
        <button
          className="btn primario"
          disabled={!datos || datos.cerrada || !datos.cobros.length}
          onClick={() => ejecutar(() => cerrarCaja(fecha))}
        >
          {datos?.cerrada ? "Caja cerrada ✔" : "Cerrar caja del día"}
        </button>
      </div>
      <Mensaje mensaje={mensaje} />
      {datos && (
        <>
          <div className="kpis">
            <div className="tarjeta kpi">
              <b>
                {m} {datos.total}
              </b>
              Total del día
            </div>
            <div className="tarjeta kpi">
              <b>{datos.cobros.length}</b>Cobros
            </div>
            {Object.entries(datos.por_metodo).map(([metodo, valor]) => (
              <div className="tarjeta kpi" key={metodo}>
                <b>
                  {m} {valor}
                </b>
                {metodo}
              </div>
            ))}
          </div>
          <div className="tabla-scroll">
            <table>
              <thead>
                <tr>
                  <th>Hora</th>
                  <th>Cliente</th>
                  <th>Servicio</th>
                  <th>Método</th>
                  <th>Monto</th>
                </tr>
              </thead>
              <tbody>
                {datos.cobros.map((x) => (
                  <tr key={x.id}>
                    <td>{x.hora}</td>
                    <td>{x.cliente}</td>
                    <td>{x.servicio}</td>
                    <td>{x.metodo}</td>
                    <td>
                      {m} {x.monto}
                    </td>
                  </tr>
                ))}
                {!datos.cobros.length && (
                  <tr>
                    <td colSpan="5">Sin cobros en esta fecha. Cobra desde la pestaña Reservas.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
      <h3 style={{ marginTop: "1.5rem" }}>Últimos cierres</h3>
      <ul className="lista-info">
        {(cierres.datos || []).map((x) => (
          <li key={x.fecha}>
            <b>{fechaCorta(x.fecha)}</b>
            {m} {x.total} · {x.cobros} cobros
          </li>
        ))}
        {cierres.datos && !cierres.datos.length && <li>Aún no hay cierres.</li>}
      </ul>
    </>
  );
}
