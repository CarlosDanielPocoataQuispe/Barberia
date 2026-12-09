//req 7 reporte en pdf y csv (los genera el backend), req 8 graficos estadisticos con datos de la base de datos
import { useState } from "react";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { moneda } from "../../controllers/formato";
import { leerEstadisticas, descargarReporte } from "../../models/reporteModel";
import GraficoBarras from "../components/GraficoBarras";
import Mensaje from "../components/Mensaje";

export default function TabReportes() {
  const { c } = useContenido();
  const { datos } = useDatos(leerEstadisticas);
  const { mensaje, ejecutar } = useAccion();
  const [rango, setRango] = useState({ desde: "", hasta: "" });
  const m = moneda(c);

  return (
    <>
      <div className="barra-herramientas">
        <div className="campo">
          <label>Desde (opcional)</label>
          <input
            type="date"
            value={rango.desde}
            onChange={(e) => setRango({ ...rango, desde: e.target.value })}
          />
        </div>
        <div className="campo">
          <label>Hasta (opcional)</label>
          <input
            type="date"
            value={rango.hasta}
            onChange={(e) => setRango({ ...rango, hasta: e.target.value })}
          />
        </div>
        <button
          className="btn primario"
          onClick={() => ejecutar(() => descargarReporte("pdf", rango.desde, rango.hasta), "PDF descargado")}
        >
          Descargar PDF
        </button>
        <button
          className="btn"
          onClick={() => ejecutar(() => descargarReporte("csv", rango.desde, rango.hasta), "CSV descargado")}
        >
          Descargar Excel (CSV)
        </button>
      </div>
      <Mensaje mensaje={mensaje} />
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
              <b>{datos.atendidas}</b>Cobros registrados
            </div>
            <div className="tarjeta kpi">
              <b>{datos.clientes_frecuentes[0]?.nombre || "—"}</b>Cliente más frecuente
            </div>
          </div>
          <div className="graficos">
            <div className="tarjeta">
              <h3>Servicios más solicitados</h3>
              <GraficoBarras datos={datos.mas_solicitados} />
            </div>
            <div className="tarjeta">
              <h3>Ingresos de los últimos 7 días ({m})</h3>
              <GraficoBarras datos={datos.ingresos_por_dia} />
            </div>
            <div className="tarjeta">
              <h3>Clientes frecuentes</h3>
              <GraficoBarras datos={datos.clientes_frecuentes} sufijo=" v." />
            </div>
          </div>
        </>
      )}
    </>
  );
}
