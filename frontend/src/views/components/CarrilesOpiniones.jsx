//req 3 opiniones en 2 carriles que se mueven en sentidos opuestos (vienen de la base de datos)
function Carril({ tarjetas, duracion, inversa }) {
  // la lista se dibuja dos veces para que el movimiento no tenga saltos
  const lista = [...tarjetas, ...tarjetas];
  return (
    <div className="carril-ventana">
      <div className={`carril ${inversa ? "inversa" : ""}`} style={{ animationDuration: duracion }}>
        {lista.map((c, i) => (
          <figure className="carril-tarjeta" key={i} aria-hidden={i >= tarjetas.length}>
            <div className="carril-cabecera">
              <span className="carril-avatar">{c.autor.slice(0, 2).toUpperCase()}</span>
              <div>
                <div className="carril-nombre">{c.autor}</div>
                <div className="carril-fecha">{new Date(c.fecha).toLocaleDateString("es-BO")}</div>
              </div>
            </div>
            <blockquote>“{c.texto}”</blockquote>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default function CarrilesOpiniones({ opiniones }) {
  if (!opiniones || opiniones.length === 0) return <p className="centrado">Todavía no hay opiniones.</p>;
  // se repiten las opiniones hasta tener al menos 8 tarjetas
  const veces = Math.max(1, Math.ceil(8 / opiniones.length));
  const carril1 = Array.from({ length: veces }, () => opiniones).flat();
  const carril2 = [...carril1].reverse();
  const duracion = `${carril1.length * 9}s`;
  return (
    <div className="carriles" aria-label="Opiniones de clientes">
      <Carril tarjetas={carril1} duracion={duracion} />
      <Carril tarjetas={carril2} duracion={duracion} inversa />
    </div>
  );
}
