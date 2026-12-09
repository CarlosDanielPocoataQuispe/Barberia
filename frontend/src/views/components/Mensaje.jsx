//req 4 caja de mensaje (ok o error) para los resultados de las acciones
export default function Mensaje({ mensaje }) {
  return mensaje ? <div className={`aviso ${mensaje.tipo}`}>{mensaje.texto}</div> : null;
}
