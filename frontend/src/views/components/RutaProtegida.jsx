//req 10 permisos: solo entra a la pagina quien tenga el rol indicado
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../controllers/AuthContext";

export default function RutaProtegida({ roles, children }) {
  const { usuario, tieneRol } = useAuth();
  const loc = useLocation();
  if (!usuario) return <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />;
  if (roles && !tieneRol(...roles)) return <Navigate to="/" replace />;
  return children;
}
