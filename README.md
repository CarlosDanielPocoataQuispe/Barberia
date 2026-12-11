# Carlitos Barbería · Sistema de gestión (proyectoTyoeORM)

Backend en **NestJS + TypeORM + PostgreSQL (Supabase)**, frontend en **React + Vite** y script **SQL** con tablas y pocos datos de prueba.

```
proyectoTyoeORM/
  backend/   api en nestjs (puerto 3001, swagger en /docs)
  frontend/  sitio en react (puerto 5173)
  sql/       barberia.postgres.sql  (tablas y datos de prueba para PostgreSQL / Supabase)
  postman/   barberia-postman.json  (coleccion con ~100 peticiones)
```

## 1. Cómo ejecutarlo

1. Ten **PostgreSQL** instalado y crea una base llamada `barberia`.
2. Carga el esquema: `psql -U postgres -d barberia -f sql/barberia.postgres.sql`. Crea las tablas y los datos de prueba.
3. **Backend** (terminal en la carpeta `backend`):
   ```
   npm install
   npm run start:dev
   ```
   Queda en `http://localhost:3001` y la documentación Swagger en `http://localhost:3001/docs`.
   (Usuario, clave y direccion de la base: mira `backend/.env.example`.)
4. **Frontend** (otra terminal, carpeta `frontend`):
   ```
   npm install
   npm run dev
   ```
   Abre `http://localhost:5173`.

> Si el sitio dice "No se pudo conectar con el servidor", el backend o PostgreSQL no están encendidos.

## 2. Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Dueño / barbero | carlos@carlitosbarberia.bo | Carlos#2026 |
| Programador | prog@gmail.com | Prog#xd69 |
| Cliente | cliente@demo.bo | Cliente#2026 |

Las contraseñas están guardadas **encriptadas** (bcrypt) en la tabla `usuarios`.

## 3. Roles

- **Cliente:** reserva citas (con promociones), las edita o cancela, avisa su pago (QR, transferencia, depósito o WhatsApp), confirma que lo atendieron, comenta, ve su tarjeta de **fidelidad** y canjea premios.
- **Dueño:** panel con 13 pestañas: reservas, atención presencial (clientes sin internet), clientes, servicios, categorías, promociones, horarios, caja, fidelidad, comentarios, galería (sube fotos), contenido del sitio (edita todos los textos e imágenes) y reportes (PDF, Excel y gráficos).
- **Programador:** estado del sistema (frontend, backend, base de datos), bitácora de accesos, usuarios (activar, desactivar, contraseña temporal, crear personal) y respaldo.

## 4. Probar el backend en Postman

1. Importa `postman/barberia-postman.json`.
2. Para entrar necesitas el captcha. Hay dos formas:
   - **Fácil (solo pruebas):** arranca el backend con `set CAPTCHA_PRUEBAS=si` (cmd de Windows) y luego `npm run start:dev`. El texto `PRUEBA` siempre sirve (ya está en la variable `captcha_texto`).
   - **Real:** ejecuta `1 Captcha`, copia el valor de `imagen` en la barra del navegador, lee las 5 letras y ponlas en la variable `captcha_texto`.
3. Ejecuta `1 Captcha` y luego `2a Login dueno` (o cliente o programador). El token se guarda solo y se usa en las demás peticiones.

## 5. Cómo funciona lo importante

- **Captcha (req 10):** `GET /auth/captcha` crea una imagen de 5 caracteres y guarda el texto en el servidor 5 minutos. El login envía `captcha_id` y `captcha_texto`; cada captcha sirve una sola vez.
- **Bloqueo (req 11):** 3 contraseñas incorrectas bloquean el acceso 2 minutos (tabla `intentos_login`).
- **Recuperar contraseña (req 12):** se pide un código de 6 dígitos (guardado encriptado, vence en 10 min). En pruebas el backend lo devuelve en la respuesta; el envío por correo o SMS queda **pendiente**. Para quien no tiene internet, el programador entrega una contraseña temporal.
- **Bitácora (req 13):** cada ingreso, salida, intento fallido, bloqueo y recuperación se guarda con usuario, IP, navegador y fecha.
- **Clientes sin internet:** el dueño registra la atención por nombre y celular (pestaña *Atención presencial*). Si esa persona se registra después con el mismo celular, se une su historial.
- **Fidelidad:** cada **5** atenciones pagadas, **verificadas por el dueño** y **confirmadas por el cliente** (o confirmadas solas a los 3 días) se gana un premio. El premio es del servicio más pedido en esas visitas (si hay empate, el más barato). Es **acumulable**, **no transferible**, no se cambia por dinero y **vence** a los 6 meses. Con varios premios acumulados el cliente puede canjear un servicio de mayor valor (el sistema recomienda el de mayor valor que le alcanza). El canje lo aprueba el dueño. Todo se edita en el panel (pestaña *Fidelidad*): visitas, criterio, vigencia, máximo acumulado y los textos de las reglas.
- **Promociones:** el dueño las crea con ocasión (Día del Padre, Día del Hombre, cumpleaños...), servicio, precio, **stock** y **fecha límite**. Al reservar con una promoción baja el stock y al cancelar vuelve.
- **Contenido editable:** los textos, fotos y datos de contacto salen de la tabla `contenido`; el dueño los cambia en el panel sin tocar código.
- **Eliminación lógica (req 3):** servicios, categorías, promociones, comentarios, fotos y reservas no se borran, se marcan con `eliminado = 1`.
- **Comentarios:** los comentarios de clientes quedan ocultos hasta que el dueño los apruebe. No hay sistema de estrellas.

## 6. Requisitos del proyecto

| N.º | Requisito | Dónde está |
|---|---|---|
| 1 | Objetivo definido | este README y la página de inicio |
| 2 | Menú | `frontend/src/views/components/Header.jsx` y `pages/Panel.jsx` |
| 3 | CRUD con eliminación lógica | backend: servicios, categorías, promociones, comentarios, galería, reservas · frontend: pestañas del panel |
| 4 | Frontend en React | `frontend/` |
| 5 | Backend en NestJS | `backend/` |
| 6 | Validaciones | backend: DTO con class-validator · frontend: `controllers/validaciones.js` y formularios |
| 7 | Reporte en PDF | `GET /reportes/ingresos/pdf` (pdfkit) · pestaña *Reportes* |
| 8 | Gráfico estadístico | `GET /reportes/estadisticas` · `components/GraficoBarras.jsx` |
| 9 | Contraseña débil / intermedia / fuerte y encriptada | `auth.service.ts` (bcrypt) · `BarraFuerza.jsx` |
| 10 | Login, permisos y captcha | JWT + `auth.guard.ts` + `@Roles` · `captcha.service.ts` |
| 11 | 3 intentos y bloqueo | `auth.service.ts` · tabla `intentos_login` |
| 12 | Olvidé mi contraseña | `/auth/recuperar` y `/auth/restablecer` · `FormRecuperar.jsx` |
| 13 | Log de acceso | tabla `bitacora` · pestaña *Bitácora* |
| 14 | Funciona en móvil | CSS responsive y menú hamburguesa |
| 15 | Swagger | `http://localhost:3001/docs` |
| 16 | GitHub y Telegram | **pondrá después** |
| 17 | Sitio gratuito | **pondrá después** (el frontend ya trae `vercel.json`) |
| 18 | Docker | **pondrá después** |
| 19 | Kubernetes | **pondrá después** |
| 20 | Agente inteligente (opcional) | **pondrá después** |

Los comentarios del código dicen `//req N descripcion`, así que puedes buscar `req 10` en todo el proyecto.

## 7. Dónde está el diseño (frontend)

| Quiero cambiar... | Archivo (`frontend/src/views/styles/`) |
|---|---|
| Colores, las 3 fuentes, medidas | `tema.css` |
| Botones, formularios, tarjetas, tablas | `base.css` |
| Barra superior, menú, footer | `layout.css` |
| Página de inicio | `inicio.css` y `views/pages/Inicio.jsx` |
| Cortes, reservas, paneles | `paginas.css` |
| Animaciones | `efectos.css` |

Los **textos y fotos** de cada página no están en el código: se editan en el panel (*Contenido del sitio*, *Galería*, *Servicios*...).

## 8. Notas

- Los datos de `sql/barberia.postgres.sql` (precios, comentarios, reservas, promoción) son de **ejemplo**; edítalos o bórralos desde el panel.
- Las fotos de ejemplo están en `frontend/public/uploads/`. Las que sube el dueño van a Supabase Storage (bucket `fotos`) cuando estan definidas `SUPABASE_URL` y `SUPABASE_SERVICE_KEY`; si no, se guardan en `backend/uploads/`.
- Antes de publicar: cambia `JWT_SECRET`, pon `MOSTRAR_CODIGO=no` y deja `CAPTCHA_PRUEBAS=no`.
- `synchronize` de TypeORM está en `false`: las tablas las crea `barberia.postgres.sql`.

## En linea
- Base de datos y fotos: **Supabase** (PostgreSQL y Storage).
- Backend: proyecto de **Vercel** con raiz `backend/`. Variables: `DATABASE_URL`, `BD_SSL=si`, `JWT_SECRET`, `FRONTEND_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SUPABASE_BUCKET`, `MOSTRAR_CODIGO`.
- Frontend: proyecto de **Vercel** con raiz `frontend/`. Variable: `VITE_API_URL` (direccion del backend).
- Cada `git push` a `main` vuelve a publicar ambos. Los cambios en las tablas se aplican aparte en Supabase.

## Docker (req 18)
Todo el sistema (base de datos, backend y frontend) se levanta con un solo comando. Solo hace falta tener **Docker Desktop** encendido.

```bash
docker compose up --build
```

La primera vez tarda unos minutos porque descarga las imagenes. Cuando termina:
- Sitio: http://localhost:8080
- API y documentacion Swagger: http://localhost:3001/docs

La base se crea sola con los datos de ejemplo de `sql/barberia.postgres.sql`. Las fotos que sube el dueño se guardan en un volumen y no se pierden al apagar.

| Comando | Para que sirve |
|---|---|
| `docker compose ps` | Ver los 3 servicios y su estado |
| `docker compose logs -f backend` | Ver los mensajes del backend |
| `docker compose down` | Apagar (los datos se conservan) |
| `docker compose down -v` | Apagar y borrar base de datos y fotos (empezar de cero) |

Las variables opcionales estan en `.env.example` (copialo como `.env` si quieres cambiarlas). En Docker el codigo de recuperacion de contraseña se muestra en pantalla (`MOSTRAR_CODIGO=si`) porque es solo para pruebas en tu computadora.

## Kubernetes (req 19)
Los archivos estan en la carpeta `k8s/` y describen el mismo sistema para un cluster local (Docker Desktop con Kubernetes activado, modo Kubeadm).

| Archivo | Que contiene |
|---|---|
| `00-namespace.yaml` | Espacio de nombres `barberia` |
| `01-configuracion.yaml` | ConfigMap (variables) y Secret (clave de la base y del token) |
| `02-postgres.yaml` | Disco persistente, PostgreSQL y su servicio interno |
| `03-backend.yaml` | Backend con 2 copias, disco para las fotos y servicio en el puerto 3001 |
| `04-frontend.yaml` | Frontend con 2 copias y servicio en el puerto 8080 |

```bash
docker compose down
docker build -t barberia-backend:k8s ./backend
docker build -t barberia-frontend:k8s ./frontend
kubectl apply -f k8s/00-namespace.yaml
kubectl create configmap postgres-init --from-file=01-barberia.sql=sql/barberia.postgres.sql -n barberia --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -f k8s/
kubectl get pods -n barberia
```

Cuando todos los pods estan en `Running` el sitio queda en http://localhost:8080 y la API en http://localhost:3001/docs. Si el servicio no se expone en localhost, usar `kubectl port-forward svc/frontend 8080:8080 -n barberia` y `kubectl port-forward svc/backend 3001:3001 -n barberia`.

| Comando | Para que sirve |
|---|---|
| `kubectl get all -n barberia` | Ver pods, servicios y deployments |
| `kubectl logs deployment/backend -n barberia` | Ver los mensajes del backend |
| `kubectl scale deployment backend --replicas=3 -n barberia` | Cambiar la cantidad de copias |
| `kubectl delete namespace barberia` | Borrar todo (incluidos los discos) |
