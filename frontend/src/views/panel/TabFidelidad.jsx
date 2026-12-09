//req 3 fidelidad: el dueño edita las reglas y los textos que ven los clientes, y aprueba o rechaza los canjes
//req 6 validaciones simples (el backend las repite)
import { useEffect, useState } from "react";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { moneda } from "../../controllers/formato";
import {
  leerReglasPublicas,
  guardarReglas,
  listarTextos,
  crearTexto,
  editarTexto,
  borrarTexto,
  listarCanjes,
  aprobarCanje,
  rechazarCanje,
} from "../../models/fidelidadModel";
import Mensaje from "../components/Mensaje";

export default function TabFidelidad() {
  const { c } = useContenido();
  const reglas = useDatos(leerReglasPublicas);
  const textos = useDatos(listarTextos);
  const canjes = useDatos(() => listarCanjes("solicitado"));
  const { mensaje, ejecutar } = useAccion(async () => {
    await reglas.recargar();
    await textos.recargar();
    await canjes.recargar();
  });
  const [f, setF] = useState(null);
  const [nuevoTexto, setNuevoTexto] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (reglas.datos) setF(reglas.datos.reglas);
  }, [reglas.datos]);
  if (!f) return null;
  const cambiar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });

  function guardar(e) {
    e.preventDefault();
    if (f.titulo.trim().length < 3) return setError("Escribe un título.");
    if (Number(f.visitas_por_premio) < 1) return setError("Las visitas por premio deben ser 1 o más.");
    setError("");
    ejecutar(() =>
      guardarReglas({
        activo: f.activo,
        titulo: f.titulo,
        visitas_por_premio: Number(f.visitas_por_premio),
        criterio: f.criterio,
        vigencia_meses: Number(f.vigencia_meses),
        maximo_acumulado: Number(f.maximo_acumulado),
        confirmar_dias: Number(f.confirmar_dias),
      }),
    );
  }

  return (
    <>
      <Mensaje mensaje={mensaje} />
      <h3>Canjes pendientes de aprobar</h3>
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Celular</th>
              <th>Servicio</th>
              <th>Valor</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(canjes.datos || []).map((k) => (
              <tr key={k.id}>
                <td>{k.cliente}</td>
                <td>{k.celular}</td>
                <td>{k.servicio}</td>
                <td>
                  {moneda(c)} {k.valor_servicio}
                </td>
                <td className="celda-botones">
                  <button className="btn chico primario" onClick={() => ejecutar(() => aprobarCanje(k.id))}>
                    Aprobar (servicio gratis)
                  </button>
                  <button
                    className="btn chico peligro"
                    onClick={() => {
                      const nota = prompt("Motivo del rechazo (opcional)") || "";
                      ejecutar(() => rechazarCanje(k.id, nota));
                    }}
                  >
                    Rechazar
                  </button>
                </td>
              </tr>
            ))}
            {canjes.datos && !canjes.datos.length && (
              <tr>
                <td colSpan="5">No hay canjes pendientes.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <form className="tarjeta" onSubmit={guardar} noValidate style={{ margin: "1.5rem 0" }}>
        <h3>Reglas del programa</h3>
        {error && <div className="aviso error">{error}</div>}
        <div className="formulario-doble">
          <div className="campo">
            <label>Título</label>
            <input value={f.titulo} onChange={cambiar("titulo")} />
          </div>
          <div className="campo">
            <label>Atenciones para ganar un premio</label>
            <input
              type="number"
              min="1"
              value={f.visitas_por_premio}
              onChange={cambiar("visitas_por_premio")}
            />
          </div>
          <div className="campo">
            <label>Servicio del premio</label>
            <select value={f.criterio} onChange={cambiar("criterio")}>
              <option value="mas_comun">El más pedido (empate: el más barato)</option>
              <option value="minimo">Siempre el más barato</option>
            </select>
          </div>
          <div className="campo">
            <label>Vigencia del premio (meses)</label>
            <input type="number" min="1" value={f.vigencia_meses} onChange={cambiar("vigencia_meses")} />
          </div>
          <div className="campo">
            <label>Máximo de premios acumulados (0 = sin límite)</label>
            <input type="number" min="0" value={f.maximo_acumulado} onChange={cambiar("maximo_acumulado")} />
          </div>
          <div className="campo">
            <label>Días para que una atención se confirme sola</label>
            <input type="number" min="0" value={f.confirmar_dias} onChange={cambiar("confirmar_dias")} />
          </div>
        </div>
        <label>
          <input
            type="checkbox"
            checked={!!f.activo}
            onChange={(e) => setF({ ...f, activo: e.target.checked ? 1 : 0 })}
          />{" "}
          Programa activo
        </label>
        <div style={{ marginTop: "1rem" }}>
          <button className="btn primario">Guardar reglas</button>
        </div>
      </form>

      <div className="tarjeta">
        <h3>Textos de las reglas (los ven los clientes)</h3>
        {(textos.datos || []).map((t) => (
          <div className="reserva-item" key={t.id} style={{ marginBottom: ".6rem" }}>
            <span>
              {t.orden}. {t.texto} {!t.visible && <small>(oculto)</small>}
            </span>
            <div className="fila-botones">
              <button
                className="btn chico"
                onClick={() => {
                  const texto = prompt("Editar texto", t.texto);
                  if (texto) ejecutar(() => editarTexto(t.id, { texto, orden: t.orden, visible: t.visible }));
                }}
              >
                Editar
              </button>
              <button
                className="btn chico"
                onClick={() =>
                  ejecutar(() =>
                    editarTexto(t.id, { texto: t.texto, orden: t.orden, visible: t.visible ? 0 : 1 }),
                  )
                }
              >
                {t.visible ? "Ocultar" : "Mostrar"}
              </button>
              <button className="btn chico peligro" onClick={() => ejecutar(() => borrarTexto(t.id))}>
                Quitar
              </button>
            </div>
          </div>
        ))}
        <div className="campo">
          <label>Agregar una regla nueva</label>
          <input value={nuevoTexto} maxLength={250} onChange={(e) => setNuevoTexto(e.target.value)} />
        </div>
        <button
          className="btn"
          onClick={async () => {
            if (nuevoTexto.trim().length < 5) return;
            const r = await ejecutar(
              () => crearTexto({ texto: nuevoTexto, orden: (textos.datos?.length || 0) + 1 }),
              "Regla agregada",
            );
            if (r) setNuevoTexto("");
          }}
        >
          Agregar
        </button>
      </div>
    </>
  );
}
