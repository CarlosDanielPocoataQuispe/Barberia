# req 18 imagen del frontend (react): se compila con vite y lo sirve nginx
FROM node:22-alpine AS compilacion
WORKDIR /app
# req 18 la direccion del backend se fija al compilar (es la que usa el navegador)
ARG VITE_API_URL=http://localhost:3001
ENV VITE_API_URL=$VITE_API_URL
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=compilacion /app/dist /usr/share/nginx/html
EXPOSE 80
