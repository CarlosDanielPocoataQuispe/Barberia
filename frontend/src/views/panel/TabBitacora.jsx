//req 13 log de acceso: usuario, ip, evento, navegador, fecha y hora (lo guarda el backend)
import { useState } from "react";
import { useDatos } from "../../controllers/useDatos";
import { leerBitacora } from "../../models/sistemaModel";

export default function TabBitacora() {
  const { datos } = useDatos(leerBitacora);
  const [q, setQ] = useState("");
  const lista = (datos || []).filter((b) => (b.usuario + b.evento).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="barra-herramientas">
        <div className="campo">
          <label>Buscar usuario o evento</label>
          <input value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>Usuario</th>
              <th>IP</th>
              <th>Evento</th>
              <th>Navegador</th>
              <th>Fecha y hora</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((b) => (
              <tr key={b.id}>
                <td>{b.usuario}</td>
                <td>{b.ip}</td>
                <td>{b.evento}</td>
                <td>{b.navegador}</td>
                <td>{b.fecha}</td>
              </tr>
            ))}
            {!lista.length && (
              <tr>
                <td colSpan="5">Sin registros.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
