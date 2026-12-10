//req 8 grafico estadistico de dona (asistencia de clientes). los datos vienen del backend
import "../styles/graficos.css";

const COLORES = {
  atendida: "var(--color-ok)",
  confirmada: "var(--color-acento)",
  pendiente: "var(--color-alerta)",
  cancelada: "var(--color-error)",
  no_vino: "var(--color-bronce)",
};

export default function GraficoDona({ datos, centro = "reservas" }) {
  const total = datos.reduce((suma, d) => suma + d.cantidad, 0);
  if (total === 0) return <p className="grafico-vacio">Sin reservas en este período.</p>;

  const radio = 60;
  const circunferencia = 2 * Math.PI * radio;
  let acumulado = 0;

  return (
    <div className="dona-contenedor">
      <svg viewBox="0 0 160 160" role="img" aria-label="Asistencia de clientes">
        <circle className="fondo" cx="80" cy="80" r={radio} fill="none" strokeWidth="26" />
        {datos
          .filter((d) => d.cantidad > 0)
          .map((d) => {
            const largo = (d.cantidad / total) * circunferencia;
            const trozo = (
              <circle
                key={d.estado}
                cx="80"
                cy="80"
                r={radio}
                fill="none"
                strokeWidth="26"
                style={{ stroke: COLORES[d.estado] }}
                strokeDasharray={`${largo} ${circunferencia - largo}`}
                strokeDashoffset={-acumulado}
                transform="rotate(-90 80 80)"
              >
                <title>{`${d.nombre}: ${d.cantidad}`}</title>
              </circle>
            );
            acumulado += largo;
            return trozo;
          })}
        <text className="dona-centro" x="80" y="82" textAnchor="middle">
          {total}
        </text>
        <text className="dona-centro-texto" x="80" y="100" textAnchor="middle">
          {centro}
        </text>
      </svg>
      <ul className="dona-leyenda">
        {datos.map((d) => (
          <li key={d.estado}>
            <i style={{ background: COLORES[d.estado] }} />
            {d.nombre}
            <b>
              {d.cantidad} · {Math.round((d.cantidad / total) * 100)}%
            </b>
          </li>
        ))}
      </ul>
    </div>
  );
}
