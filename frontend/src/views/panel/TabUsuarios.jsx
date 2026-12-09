//req 10 usuarios: activar, desactivar, dar una contrasena temporal (para quien no tiene internet) y crear cuentas del personal
//req 6 validaciones simples (el backend las repite)
import { useState } from "react";
import { useAuth } from "../../controllers/AuthContext";
import { useDatos } from "../../controllers/useDatos";
import { useAccion } from "../../controllers/useAccion";
import { esCorreo, esCelular, esNombre } from "../../controllers/validaciones";
import {
  listarUsuarios,
  cambiarEstadoUsuario,
  restablecerUsuario,
  crearUsuario,
} from "../../models/sistemaModel";
import Mensaje from "../components/Mensaje";

export default function TabUsuarios() {
  const { usuario } = useAuth();
  const { datos, recargar } = useDatos(listarUsuarios);
  const { mensaje, ejecutar, ponerMensaje } = useAccion(recargar);
  const [f, setF] = useState({ nombre: "", celular: "", correo: "", contrasena: "", rol: "dueno" });
  const cambiar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });

  async function crear(e) {
    e.preventDefault();
    if (!esNombre(f.nombre) || !esCelular(f.celular) || !esCorreo(f.correo)) {
      return ponerMensaje({ tipo: "error", texto: "Revisa el nombre, el celular (8 dígitos) y el correo." });
    }
    const r = await ejecutar(() => crearUsuario(f), "Usuario creado");
    if (r) setF({ nombre: "", celular: "", correo: "", contrasena: "", rol: "dueno" });
  }

  async function temporal(id) {
    const r = await ejecutar(() => restablecerUsuario(id));
    if (r)
      alert(`Contraseña temporal: ${r.contrasena_temporal}\nEntrégala al usuario y pídele que la cambie.`);
  }

  return (
    <>
      <Mensaje mensaje={mensaje} />
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Celular</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {(datos || []).map((u) => (
              <tr key={u.id}>
                <td>{u.nombre}</td>
                <td>{u.correo}</td>
                <td>{u.celular}</td>
                <td>{u.rol}</td>
                <td>
                  <span className={`insignia ${u.activo ? "atendida" : "cancelada"}`}>
                    {u.activo ? "activo" : "inactivo"}
                  </span>
                </td>
                <td className="celda-botones">
                  {u.id !== usuario.id && (
                    <button
                      className="btn chico"
                      onClick={() => ejecutar(() => cambiarEstadoUsuario(u.id, u.activo ? 0 : 1))}
                    >
                      {u.activo ? "Desactivar" : "Activar"}
                    </button>
                  )}
                  <button className="btn chico" onClick={() => temporal(u.id)}>
                    Contraseña temporal
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form className="tarjeta" onSubmit={crear} noValidate style={{ marginTop: "1.5rem" }}>
        <h3>Crear cuenta del personal</h3>
        <div className="formulario-doble">
          <div className="campo">
            <label>Nombre</label>
            <input value={f.nombre} onChange={cambiar("nombre")} />
          </div>
          <div className="campo">
            <label>Celular</label>
            <input value={f.celular} maxLength={8} onChange={cambiar("celular")} />
          </div>
          <div className="campo">
            <label>Correo</label>
            <input type="email" value={f.correo} onChange={cambiar("correo")} />
          </div>
          <div className="campo">
            <label>Contraseña</label>
            <input type="password" value={f.contrasena} onChange={cambiar("contrasena")} />
          </div>
          <div className="campo">
            <label>Rol</label>
            <select value={f.rol} onChange={cambiar("rol")}>
              <option value="dueno">Dueño</option>
              <option value="programador">Programador</option>
            </select>
          </div>
        </div>
        <button className="btn primario">Crear cuenta</button>
      </form>
    </>
  );
}
