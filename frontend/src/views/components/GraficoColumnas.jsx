//req 8 grafico estadistico de columnas (ganancias por dia o por semana). los datos vienen del backend
import "../styles/graficos.css";

// busca un maximo "redondo" para que el eje se lea bien (por ejemplo 120 en vez de 113)
function maximoRedondo(maximo) {
  if (maximo <= 0) return 10;
  const potencia = Math.pow(10, Math.floor(Math.log10(maximo)));
  for (const paso of [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 4.8, 6, 8, 10]) {
    if (maximo <= paso * potencia) return paso * potencia;
  }
  return 10 * potencia;
}

export default function GraficoColumnas({ datos, prefijo = "" }) {
  const total = datos.reduce((suma, d) => suma + d.cantidad, 0);
  if (!datos.length || total === 0) return <p className="grafico-vacio">Sin ingresos en este período.</p>;

  const ancho = 640;
  const alto = 260;
  const margen = { izquierda: 50, derecha: 10, arriba: 16, abajo: 34 };
  const areaAncho = ancho - margen.izquierda - margen.derecha;
  const areaAlto = alto - margen.arriba - margen.abajo;
  const tope = maximoRedondo(Math.max(...datos.map((d) => d.cantidad)));
  const paso = areaAncho / datos.length;
  const columna = Math.max(2, paso * 0.68);
  const cadaCuantas = Math.ceil(datos.length / 8);
  const guias = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg className="grafico-columnas" viewBox={`0 0 ${ancho} ${alto}`} role="img" aria-label="Ganancias por período">
      {guias.map((g) => {
        const y = margen.arriba + areaAlto * (1 - g);
        return (
          <g key={g}>
            <line className={g === 0 ? "eje" : "guia"} x1={margen.izquierda} x2={ancho - margen.derecha} y1={y} y2={y} />
            <text x={margen.izquierda - 8} y={y + 4} textAnchor="end">
              {Number((tope * g).toFixed(2))}
            </text>
          </g>
        );
      })}
      {datos.map((d, i) => {
        const alturaColumna = (d.cantidad / tope) * areaAlto;
        const x = margen.izquierda + i * paso + (paso - columna) / 2;
        const y = margen.arriba + areaAlto - alturaColumna;
        return (
          <g key={i}>
            {d.cantidad > 0 && (
              <rect className="columna" x={x} y={y} width={columna} height={alturaColumna}>
                <title>{`${d.nombre}: ${prefijo} ${d.cantidad}`}</title>
              </rect>
            )}
            {d.cantidad > 0 && datos.length <= 12 && (
              <text className="valor" x={x + columna / 2} y={y - 4} textAnchor="middle">
                {d.cantidad}
              </text>
            )}
            {i % cadaCuantas === 0 && (
              <text x={x + columna / 2} y={alto - 12} textAnchor="middle">
                {d.nombre}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
