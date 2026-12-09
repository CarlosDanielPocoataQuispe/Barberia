//req 9 muestra si la contrasena es debil, intermedia o fuerte
import { fuerzaPassword } from "../../controllers/validaciones";

export default function BarraFuerza({ password }) {
  const f = fuerzaPassword(password);
  const clase = f.nivel === "débil" ? "debil" : f.nivel;
  return (
    <>
      <div className="fuerza">
        <i className={clase} style={{ width: `${f.porcentaje}%` }} />
      </div>
      <small style={{ color: "var(--color-texto-suave)" }}>
        Fuerza: <b>{f.nivel || "—"}</b>
      </small>
      <ul className="reglas" style={{ marginTop: ".5rem" }}>
        {f.reglas.map((r) => (
          <li key={r.texto} className={r.ok ? "ok" : ""}>
            {r.ok ? "✔" : "○"} {r.texto}
          </li>
        ))}
      </ul>
    </>
  );
}
