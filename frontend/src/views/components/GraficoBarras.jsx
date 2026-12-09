//req 8 grafico estadistico de barras (los datos vienen del backend)
export default function GraficoBarras({ datos, sufijo = "" }) {
  const max = Math.max(1, ...datos.map((d) => d.cantidad));
  if (!datos.length) return <p>Sin datos todavía.</p>;
  return (
    <div className="barras">
      {datos.map((d) => (
        <div className="barra-fila" key={d.nombre}>
          <span>{d.nombre}</span>
          <div className="pista">
            <i style={{ width: `${(d.cantidad / max) * 100}%` }} />
          </div>
          <b>
            {d.cantidad}
            {sufijo}
          </b>
        </div>
      ))}
    </div>
  );
}
