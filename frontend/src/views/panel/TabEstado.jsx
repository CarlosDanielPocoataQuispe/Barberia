//req 5 estado del sistema para el programador: frontend, backend y base de datos
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { URL_API } from "../../api/cliente";
import { probarBackend, leerEstadoSistema, descargarRespaldo } from "../../models/sistemaModel";
import Mensaje from "../components/Mensaje";

export default function TabEstado() {
  const ping = useDatos(probarBackend).datos;
  const sistema = useDatos(leerEstadoSistema).datos;
  const { mensaje, ejecutar } = useAccion();

  return (
    <>
      <div className="estado-grid">
        <div className="tarjeta">
          <h3>Frontend (React)</h3>
          <p>
            <span className="punto-estado abierto" /> Activo
          </p>
          <p className="estado-detalle">
            Modo: {import.meta.env.MODE}
            <br />
            Internet: {navigator.onLine ? "con conexión" : "sin conexión"}
          </p>
        </div>
        <div className="tarjeta">
          <h3>Backend (NestJS)</h3>
          {!ping && <p>Comprobando...</p>}
          {ping && (
            <p>
              <span className={`punto-estado ${ping.conectado ? "abierto" : ""}`} />{" "}
              {ping.conectado ? `Conectado · ${ping.ms} ms` : "No responde"}
            </p>
          )}
          <p className="estado-detalle">
            URL: {URL_API}
            <br />
            {sistema && `Node ${sistema.node} · activo hace ${sistema.segundos_activo} s`}
          </p>
        </div>
        <div className="tarjeta">
          <h3>Base de datos</h3>
          {sistema ? (
            <p>
              <span className={`punto-estado ${sistema.base_datos === "conectada" ? "abierto" : ""}`} />{" "}
              {sistema.base_datos}
            </p>
          ) : (
            <p>Comprobando...</p>
          )}
          <p className="estado-detalle">
            {sistema &&
              Object.entries(sistema.registros).map(([tabla, total]) => (
                <span key={tabla}>
                  {tabla}: {total}
                  <br />
                </span>
              ))}
          </p>
        </div>
      </div>
      <h3 style={{ marginTop: "2rem" }}>Respaldo de datos</h3>
      <p>Descarga un archivo con los datos de todas las tablas (sin contraseñas).</p>
      <Mensaje mensaje={mensaje} />
      <button className="btn primario" onClick={() => ejecutar(descargarRespaldo, "Respaldo descargado")}>
        Descargar respaldo (JSON)
      </button>
    </>
  );
}
