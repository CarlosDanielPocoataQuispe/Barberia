//req 2 menu del panel: cada rol ve pestañas distintas, req 10 permisos
import { useState } from "react";
import { useAuth, ROLES } from "../../controllers/AuthContext";
import TabReservas from "../panel/TabReservas";
import TabAtencion from "../panel/TabAtencion";
import TabClientes from "../panel/TabClientes";
import TabServicios from "../panel/TabServicios";
import TabCategorias from "../panel/TabCategorias";
import TabPromociones from "../panel/TabPromociones";
import TabHorarios from "../panel/TabHorarios";
import TabCaja from "../panel/TabCaja";
import TabFidelidad from "../panel/TabFidelidad";
import TabComentarios from "../panel/TabComentarios";
import TabGaleria from "../panel/TabGaleria";
import TabContenido from "../panel/TabContenido";
import TabReportes from "../panel/TabReportes";
import TabEstado from "../panel/TabEstado";
import TabBitacora from "../panel/TabBitacora";
import TabUsuarios from "../panel/TabUsuarios";

const PESTANAS = {
  [ROLES.DUENO]: [
    ["reservas", "Reservas", TabReservas],
    ["atencion", "Atención presencial", TabAtencion],
    ["clientes", "Clientes", TabClientes],
    ["servicios", "Servicios", TabServicios],
    ["categorias", "Categorías", TabCategorias],
    ["promociones", "Promociones", TabPromociones],
    ["horarios", "Horarios", TabHorarios],
    ["caja", "Caja", TabCaja],
    ["fidelidad", "Fidelidad", TabFidelidad],
    ["comentarios", "Comentarios", TabComentarios],
    ["galeria", "Galería", TabGaleria],
    ["contenido", "Contenido del sitio", TabContenido],
    ["reportes", "Reportes", TabReportes],
  ],
  [ROLES.PROGRAMADOR]: [
    ["estado", "Estado", TabEstado],
    ["bitacora", "Bitácora", TabBitacora],
    ["usuarios", "Usuarios", TabUsuarios],
  ],
};

export default function Panel() {
  const { usuario } = useAuth();
  const tabs = PESTANAS[usuario.rol];
  const [activa, setActiva] = useState(tabs[0][0]);
  const Vista = tabs.find((t) => t[0] === activa)[2];
  return (
    <section className="seccion">
      <div className="contenedor">
        <span className="etiqueta">{usuario.rol === ROLES.DUENO ? "Dueño / Barbero" : "Programador"}</span>
        <h1 className="panel-titulo">Hola, {usuario.nombre.split(" ")[0]}</h1>
        <div className="panel-tabs">
          {tabs.map(([clave, texto]) => (
            <button key={clave} className={activa === clave ? "activo" : ""} onClick={() => setActiva(clave)}>
              {texto}
            </button>
          ))}
        </div>
        <Vista />
      </div>
    </section>
  );
}
