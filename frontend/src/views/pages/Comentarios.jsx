//req 3 opiniones: carriles con movimiento. un cliente puede comentar y el dueño aprueba antes de mostrarlo
//req 6 valida el texto del comentario
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth, ROLES } from "../../controllers/AuthContext";
import { useContenido } from "../../controllers/ContenidoContext";
import { useDatos } from "../../controllers/useDatos";
import { mensajeError } from "../../api/cliente";
import { comentariosPublicos, crearComentario } from "../../models/comentarioModel";
import CarrilesOpiniones from "../components/CarrilesOpiniones";

export default function Comentarios() {
  const { usuario, tieneRol } = useAuth();
  const { c } = useContenido();
  const opiniones = useDatos(comentariosPublicos).datos || [];
  const [texto, setTexto] = useState("");
  const [mensaje, setMensaje] = useState(null);

  async function enviar(e) {
    e.preventDefault();
    if (texto.trim().length < 10)
      return setMensaje({ tipo: "error", texto: "Escribe al menos 10 caracteres." });
    try {
      const respuesta = await crearComentario(texto);
      setMensaje({ tipo: "ok", texto: respuesta.mensaje });
      setTexto("");
    } catch (fallo) {
      setMensaje({ tipo: "error", texto: mensajeError(fallo) });
    }
  }

  return (
    <section className="seccion">
      <div className="contenedor">
        <div className="titulo-seccion centrado">
          <span className="etiqueta">{c.opiniones_etiqueta}</span>
          <h1>{c.opiniones_titulo}</h1>
        </div>
      </div>

      <CarrilesOpiniones opiniones={opiniones} />

      <div className="contenedor" style={{ marginTop: "3.5rem", maxWidth: 680 }}>
        <div className="tarjeta">
          <h3>Deja tu opinión</h3>
          {!tieneRol(ROLES.CLIENTE) ? (
            <p>
              {usuario ? "Solo los clientes pueden comentar." : "Inicia sesión para comentar."}{" "}
              {!usuario && (
                <Link to="/login" state={{ from: "/comentarios" }}>
                  Ingresar
                </Link>
              )}
            </p>
          ) : (
            <form onSubmit={enviar} noValidate>
              {mensaje && <div className={`aviso ${mensaje.tipo}`}>{mensaje.texto}</div>}
              <div className="campo">
                <label htmlFor="txt">Comentario</label>
                <textarea id="txt" maxLength={300} value={texto} onChange={(e) => setTexto(e.target.value)} />
              </div>
              <button className="btn primario" type="submit">
                Publicar
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
