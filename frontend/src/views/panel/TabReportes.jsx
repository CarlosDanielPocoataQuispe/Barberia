//req 7 reporte de gestion en pdf (vista previa, imprimir o descargar) y csv, req 8 graficos estadisticos del dueño
import { useState } from "react";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { hoyTexto, moneda } from "../../controllers/formato";
import { leerEstadisticas, descargarReporte, verReportePdf } from "../../models/reporteModel";
import GraficoBarras from "../components/GraficoBarras";
import GraficoColumnas from "../components/GraficoColumnas";
import GraficoDona from "../components/GraficoDona";
import Mensaje from "../components/Mensaje";

// "2026-12-10" menos n dias
function haceDias(n) {
  const fecha = new Date(hoyTexto() + "T12:00:00");
  fecha.setDate(fecha.getDate() - n);
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
}

export default function TabReportes() {
  const { c } = useContenido();
  const [rango, setRango] = useState({ desde: haceDias(29), hasta: hoyTexto() });
  const { datos, error } = useDatos(() => leerEstadisticas(rango.desde, rango.hasta), [rango.desde, rango.hasta]);
  const { mensaje, ejecutar } = useAccion();
  const m = moneda(c);

  const ultimosDias = (n) => setRango({ desde: haceDias(n - 1), hasta: hoyTexto() });

  return (
    <>
      <div className="barra-herramientas">
        <div className="campo">
          <label>Desde</label>
          <input type="date" value={rango.desde} onChange={(e) => setRango({ ...rango, desde: e.target.value })} />
        </div>
        <div className="campo">
          <label>Hasta</label>
          <input type="date" value={rango.hasta} onChange={(e) => setRango({ ...rango, hasta: e.target.value })} />
        </div>
        <div className="rangos-rapidos">
          <button className="btn" onClick={() => ultimosDias(7)}>
            7 días
          </button>
          <button className="btn" onClick={() => ultimosDias(30)}>
            30 días
          </button>
          <button className="btn" onClick={() => ultimosDias(90)}>
            90 días
          </button>
        </div>
      </div>
      <div className="barra-herramientas">
        <button className="btn primario" onClick={() => ejecutar(() => verReportePdf(rango.desde, rango.hasta))}>
          Ver reporte (vista previa)
        </button>
        <button className="btn" onClick={() => ejecutar(() => descargarReporte("pdf", rango.desde, rango.hasta), "PDF descargado")}>
          Descargar PDF
        </button>
        <button className="btn" onClick={() => ejecutar(() => descargarReporte("csv", rango.desde, rango.hasta), "CSV descargado")}>
          Descargar Excel (CSV)
        </button>
      </div>
      <Mensaje mensaje={mensaje} />
      {error && <Mensaje mensaje={{ tipo: "error", texto: error }} />}
      {datos && (
        <>
          <div className="kpis">
            <div className="tarjeta kpi">
              <b>
                {m} {datos.ingresos_total}
              </b>
              Ingresos verificados
            </div>
            <div className="tarjeta kpi">
              <b>{datos.cobros}</b>Cobros verificados
            </div>
            <div className="tarjeta kpi">
              <b>
                {m} {datos.ticket_promedio}
              </b>
              Ticket promedio
            </div>
            <div className="tarjeta kpi">
              <b>{datos.tasa_asistencia}%</b>Asistencia de clientes
            </div>
            <div className="tarjeta kpi">
              <b>{datos.clientes_nuevos}</b>Clientes nuevos
            </div>
            <div className="tarjeta kpi">
              <b>{datos.pagos_pendientes.cantidad}</b>Pagos por verificar
            </div>
          </div>
          <div className="graficos">
            <div className="tarjeta" style={{ gridColumn: "1 / -1" }}>
              <h3>
                Ganancias por {datos.ingresos_serie.agrupado === "semana" ? "semana" : "día"} ({m})
              </h3>
              <GraficoColumnas datos={datos.ingresos_serie.serie} prefijo={m} />
            </div>
            <div className="tarjeta">
              <h3>Asistencia de clientes</h3>
              <GraficoDona datos={datos.asistencia} />
            </div>
            <div className="tarjeta">
              <h3>Servicios más solicitados</h3>
              <GraficoBarras datos={datos.mas_solicitados} sufijo=" at." />
            </div>
          </div>
        </>
      )}
    </>
  );
}
