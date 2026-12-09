//req 2 rutas del sitio (cada direccion abre una pagina del menu), req 10 algunas solo se abren con ciertos roles
import { Routes, Route } from "react-router-dom";
import { ROLES } from "./controllers/AuthContext";
import BarraAviso from "./views/components/BarraAviso";
import AvisoFidelidad from "./views/components/AvisoFidelidad";
import EfectosGlobales from "./views/components/EfectosGlobales";
import Precarga from "./views/components/Precarga";
import Header from "./views/components/Header";
import Footer from "./views/components/Footer";
import RutaProtegida from "./views/components/RutaProtegida";
import Inicio from "./views/pages/Inicio";
import Barbero from "./views/pages/Barbero";
import Cortes from "./views/pages/Cortes";
import Promociones from "./views/pages/Promociones";
import Fidelidad from "./views/pages/Fidelidad";
import Reservas from "./views/pages/Reservas";
import MisReservas from "./views/pages/MisReservas";
import FotosReales from "./views/pages/FotosReales";
import Comentarios from "./views/pages/Comentarios";
import Ubicacion from "./views/pages/Ubicacion";
import Login from "./views/pages/Login";
import Panel from "./views/pages/Panel";
import NoEncontrada from "./views/pages/NoEncontrada";

export default function App() {
  return (
    <>
      <Precarga />
      <EfectosGlobales />
      <BarraAviso />
      <Header />
      <AvisoFidelidad />
      <main>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/barbero" element={<Barbero />} />
          <Route path="/cortes" element={<Cortes />} />
          <Route path="/promociones" element={<Promociones />} />
          <Route path="/fidelidad" element={<Fidelidad />} />
          <Route path="/reservas" element={<Reservas />} />
          <Route
            path="/mis-reservas"
            element={
              <RutaProtegida roles={[ROLES.CLIENTE]}>
                <MisReservas />
              </RutaProtegida>
            }
          />
          <Route path="/fotos" element={<FotosReales />} />
          <Route path="/comentarios" element={<Comentarios />} />
          <Route path="/ubicacion" element={<Ubicacion />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/panel"
            element={
              <RutaProtegida roles={[ROLES.DUENO, ROLES.PROGRAMADOR]}>
                <Panel />
              </RutaProtegida>
            }
          />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
