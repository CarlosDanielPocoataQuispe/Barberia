# Frontend (React + Vite)

```
npm install
npm run dev      # http://localhost:5173
npm run build    # carpeta dist para publicar
```

Necesita el backend encendido (`http://localhost:3001`). Si lo cambias, copia `.env.example` como `.env` y pon `VITE_API_URL`.

- `src/api/` conexión con el backend (axios).
- `src/models/` una función por cada llamada al backend.
- `src/controllers/` sesión, contenido del sitio, validaciones y hooks.
- `src/views/` páginas, componentes, pestañas del panel y estilos.

Todo lo que se muestra (textos, fotos, precios, promociones) viene de la base de datos; el frontend no guarda datos.
