//req 4 el frontend esta hecho en react (con vite). aqui se cargan los estilos
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./controllers/AuthContext.jsx";
import { ContenidoProvider } from "./controllers/ContenidoContext.jsx";
import "./views/styles/tema.css";
import "./views/styles/base.css";
import "./views/styles/layout.css";
import "./views/styles/paginas.css";
import "./views/styles/inicio.css";
import "./views/styles/efectos.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ContenidoProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ContenidoProvider>
    </BrowserRouter>
  </StrictMode>,
);
