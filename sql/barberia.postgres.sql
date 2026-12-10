
DROP TABLE IF EXISTS bitacora, fidelidad_ajustes, fidelidad_canjes, fidelidad_premios, fidelidad_textos, fidelidad_reglas, contenido, galeria, comentarios, cierres_caja, pagos, reservas, promociones, bloqueos, horarios, servicios, categorias, recuperaciones, intentos_login, clientes, usuarios CASCADE;

-- req 13 la base trabaja con la hora de Bolivia (la bitacora y los cobros usan la hora local)
DO $$ BEGIN EXECUTE format('ALTER DATABASE %I SET timezone TO %L', current_database(), 'America/La_Paz'); END $$;


-- req 10 usuarios y roles (programador, dueno, cliente). la contrasena se guarda encriptada (req 9)
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  celular VARCHAR(20) NOT NULL,
  correo VARCHAR(120) NOT NULL UNIQUE,
  contrasena VARCHAR(100) NOT NULL,
  rol VARCHAR(30) NOT NULL DEFAULT 'cliente' CHECK (rol IN ('programador','dueno','cliente')),
  activo SMALLINT NOT NULL DEFAULT 1,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- clientes: pueden tener cuenta (usuario_id) o ser presenciales sin internet (usuario_id null)
CREATE TABLE clientes (
  id SERIAL PRIMARY KEY,
  usuario_id INT NULL UNIQUE,
  nombre VARCHAR(100) NOT NULL,
  celular VARCHAR(20) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  eliminado SMALLINT NOT NULL DEFAULT 0,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- req 11 intentos de login y bloqueo
CREATE TABLE intentos_login (
  correo VARCHAR(120) PRIMARY KEY,
  intentos INT NOT NULL DEFAULT 0,
  bloqueado_hasta TIMESTAMP NULL
);

-- req 12 recuperar contrasena (codigo guardado encriptado)
CREATE TABLE recuperaciones (
  id SERIAL PRIMARY KEY,
  correo VARCHAR(120) NOT NULL,
  codigo VARCHAR(100) NOT NULL,
  vence_en TIMESTAMP NOT NULL,
  usado SMALLINT NOT NULL DEFAULT 0,
  intentos INT NOT NULL DEFAULT 0
);

-- req 3 categorias y servicios (eliminado = eliminacion logica)
CREATE TABLE categorias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  descripcion VARCHAR(200) NULL,
  imagen VARCHAR(200) NULL,
  orden INT NOT NULL DEFAULT 0,
  visible SMALLINT NOT NULL DEFAULT 1,
  eliminado SMALLINT NOT NULL DEFAULT 0
);

CREATE TABLE servicios (
  id SERIAL PRIMARY KEY,
  categoria_id INT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(200) NULL,
  precio DECIMAL(10,2) NOT NULL,
  duracion_min INT NOT NULL DEFAULT 30,
  imagen VARCHAR(200) NULL,
  orden INT NOT NULL DEFAULT 0,
  destacado SMALLINT NOT NULL DEFAULT 0,
  visible SMALLINT NOT NULL DEFAULT 1,
  eliminado SMALLINT NOT NULL DEFAULT 0,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

-- horario por dia (0 = domingo ... 6 = sabado) y bloqueos de fechas u horas
CREATE TABLE horarios (
  id SERIAL PRIMARY KEY,
  dia_semana SMALLINT NOT NULL UNIQUE,
  atiende SMALLINT NOT NULL DEFAULT 1,
  abre TIME NOT NULL,
  cierra TIME NOT NULL
);

CREATE TABLE bloqueos (
  id SERIAL PRIMARY KEY,
  fecha DATE NOT NULL,
  hora TIME NULL,
  motivo VARCHAR(150) NULL
);

-- req 3 promociones con fecha limite, precio y stock
CREATE TABLE promociones (
  id SERIAL PRIMARY KEY,
  ocasion VARCHAR(60) NOT NULL,
  titulo VARCHAR(100) NOT NULL,
  descripcion VARCHAR(200) NULL,
  servicio_id INT NOT NULL,
  precio_promo DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 1,
  canjeadas INT NOT NULL DEFAULT 0,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  imagen VARCHAR(200) NULL,
  activa SMALLINT NOT NULL DEFAULT 1,
  eliminada SMALLINT NOT NULL DEFAULT 0,
  FOREIGN KEY (servicio_id) REFERENCES servicios(id)
);

-- req 3 reservas (citas y atenciones presenciales)
CREATE TABLE reservas (
  id SERIAL PRIMARY KEY,
  cliente_id INT NOT NULL,
  servicio_id INT NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','confirmada','atendida','cancelada','no_vino')),
  origen VARCHAR(30) NOT NULL DEFAULT 'web' CHECK (origen IN ('web','presencial','telefono')),
  precio DECIMAL(10,2) NOT NULL,
  promocion_id INT NULL,
  canje_id INT NULL,
  nota VARCHAR(200) NULL,
  confirmado_cliente SMALLINT NOT NULL DEFAULT 0,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  eliminado SMALLINT NOT NULL DEFAULT 0,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id),
  FOREIGN KEY (servicio_id) REFERENCES servicios(id),
  FOREIGN KEY (promocion_id) REFERENCES promociones(id)
);

-- pagos: el cliente puede avisar su pago (qr, transferencia...) y el dueno lo verifica
CREATE TABLE pagos (
  id SERIAL PRIMARY KEY,
  reserva_id INT NOT NULL,
  metodo VARCHAR(30) NOT NULL CHECK (metodo IN ('efectivo','qr','transferencia','deposito','whatsapp')),
  monto DECIMAL(10,2) NOT NULL,
  referencia VARCHAR(100) NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','verificado','rechazado')),
  registrado_por VARCHAR(30) NOT NULL DEFAULT 'dueno' CHECK (registrado_por IN ('cliente','dueno')),
  dia DATE NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  verificado_en TIMESTAMP NULL,
  verificado_por INT NULL,
  FOREIGN KEY (reserva_id) REFERENCES reservas(id)
);

CREATE TABLE cierres_caja (
  id SERIAL PRIMARY KEY,
  fecha DATE NOT NULL UNIQUE,
  total DECIMAL(10,2) NOT NULL,
  cobros INT NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- req 3 comentarios: el dueno elige cuales se muestran (visible)
CREATE TABLE comentarios (
  id SERIAL PRIMARY KEY,
  usuario_id INT NULL,
  autor VARCHAR(80) NOT NULL,
  texto VARCHAR(300) NOT NULL,
  fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  visible SMALLINT NOT NULL DEFAULT 0,
  eliminado SMALLINT NOT NULL DEFAULT 0,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE galeria (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(100) NOT NULL,
  imagen VARCHAR(200) NOT NULL,
  orden INT NOT NULL DEFAULT 0,
  visible SMALLINT NOT NULL DEFAULT 1,
  eliminado SMALLINT NOT NULL DEFAULT 0
);

-- textos e imagenes del sitio que el dueno puede editar (clave = valor)
CREATE TABLE contenido (
  clave VARCHAR(60) PRIMARY KEY,
  valor TEXT NULL,
  grupo VARCHAR(40) NOT NULL,
  etiqueta VARCHAR(100) NOT NULL,
  tipo VARCHAR(30) NOT NULL DEFAULT 'texto' CHECK (tipo IN ('texto','parrafo','imagen')),
  orden INT NOT NULL DEFAULT 0
);

-- fidelidad: cada n visitas pagadas y verificadas se gana un premio
CREATE TABLE fidelidad_reglas (
  id INT PRIMARY KEY,
  activo SMALLINT NOT NULL DEFAULT 1,
  titulo VARCHAR(100) NOT NULL,
  visitas_por_premio INT NOT NULL DEFAULT 5,
  criterio VARCHAR(30) NOT NULL DEFAULT 'mas_comun' CHECK (criterio IN ('mas_comun','minimo')),
  vigencia_meses INT NOT NULL DEFAULT 6,
  maximo_acumulado INT NOT NULL DEFAULT 3,
  confirmar_dias INT NOT NULL DEFAULT 3
);

CREATE TABLE fidelidad_textos (
  id SERIAL PRIMARY KEY,
  texto VARCHAR(250) NOT NULL,
  orden INT NOT NULL DEFAULT 0,
  visible SMALLINT NOT NULL DEFAULT 1
);

CREATE TABLE fidelidad_premios (
  id SERIAL PRIMARY KEY,
  cliente_id INT NOT NULL,
  servicio_id INT NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  ciclo INT NOT NULL,
  ganado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  vence_en DATE NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'disponible' CHECK (estado IN ('disponible','en_canje','canjeado','vencido')),
  canje_id INT NULL,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id),
  FOREIGN KEY (servicio_id) REFERENCES servicios(id)
);

CREATE TABLE fidelidad_canjes (
  id SERIAL PRIMARY KEY,
  cliente_id INT NOT NULL,
  servicio_id INT NOT NULL,
  valor_servicio DECIMAL(10,2) NOT NULL,
  valor_premios DECIMAL(10,2) NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'solicitado' CHECK (estado IN ('solicitado','aprobado','rechazado','cancelado')),
  nota VARCHAR(200) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resuelto_en TIMESTAMP NULL,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id),
  FOREIGN KEY (servicio_id) REFERENCES servicios(id)
);

-- ajustes manuales del dueno (por ejemplo tarjetas de papel de clientes sin internet)
CREATE TABLE fidelidad_ajustes (
  id SERIAL PRIMARY KEY,
  cliente_id INT NOT NULL,
  visitas INT NOT NULL,
  motivo VARCHAR(150) NOT NULL,
  creado_por INT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

-- req 13 bitacora de accesos
CREATE TABLE bitacora (
  id SERIAL PRIMARY KEY,
  usuario VARCHAR(120) NOT NULL,
  ip VARCHAR(60) NULL,
  evento VARCHAR(40) NOT NULL,
  navegador VARCHAR(40) NULL,
  fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_clientes_celular ON clientes(celular);
CREATE INDEX idx_reservas_fecha ON reservas(fecha);

-- req 10 captcha guardado en la base (el servidor no guarda nada en memoria)
CREATE TABLE IF NOT EXISTS captchas (
  id VARCHAR(40) PRIMARY KEY,
  texto VARCHAR(10) NOT NULL,
  vence_en TIMESTAMP NOT NULL
);

-- ============================================================
-- datos de prueba (pocos pero completos). se pueden editar desde el panel
-- cuentas: carlos@carlitosbarberia.bo / Carlos#2026 (dueno)
--          programador@sgb.bo / Prog#2026x (programador)
--          cliente@demo.bo / Cliente#2026 (cliente)
-- ============================================================
INSERT INTO usuarios (id, nombre, celular, correo, contrasena, rol) VALUES
(1, 'Carlos Daniel Pocoata Quispe', '78925504', 'carlos@carlitosbarberia.bo', '$2b$10$R8jSD4MkP7Cd1Aom6/RX0O0LtZCh278mGrcfQKeUWW67YWi8LAVoC', 'dueno'),
(2, 'Programador SGB', '70000000', 'programador@sgb.bo', '$2b$10$ugJNXtn9JiaUPIjxRLPnF.mIWtTLDMbCvftigWDAAs2PB.pn1MNgO', 'programador'),
(3, 'Cliente de Prueba', '71234567', 'cliente@demo.bo', '$2b$10$JBe6mZKRIIJ.pkav7CAZ2.lgheCOWXYvgfuxEg7lmFUhcyaL3k6GK', 'cliente');

INSERT INTO clientes (id, usuario_id, nombre, celular) VALUES
(1, 3, 'Cliente de Prueba', '71234567'),
(2, NULL, 'Luis Mamani (presencial)', '76543210');

INSERT INTO categorias (id, nombre, descripcion, imagen, orden) VALUES
(1, 'Cortes clásicos', 'Cadete, escolar y clásico para adultos mayores.', '/uploads/corte-cadete.jpg', 1),
(2, 'Cortes modernos', 'Fade, degradado con diseño, crop y corte americano.', '/uploads/corte-fade.jpg', 2),
(3, 'Barba y afeitado', 'Afeitado con navaja y afilado de barba.', '/uploads/corte-americano.jpg', 3);

INSERT INTO servicios (id, categoria_id, nombre, descripcion, precio, duracion_min, imagen, orden, destacado) VALUES
(1, 1, 'Corte cadete', 'Corte corto y parejo, clásico y fácil de mantener.', 20, 30, '/uploads/corte-cadete.jpg', 1, 0),
(2, 1, 'Corte escolar', 'Prolijo y cómodo para niños y colegiales.', 15, 30, '/uploads/corte-escolar.jpg', 2, 0),
(3, 2, 'Corte fade', 'Degradado limpio desde la piel, con acabado a detalle.', 30, 45, '/uploads/corte-fade.jpg', 3, 1),
(4, 2, 'Degradado con diseño', 'Degradado con líneas o figuras a navaja.', 40, 60, '/uploads/corte-degradado.jpg', 4, 1),
(5, 2, 'Corte crop', 'Flequillo corto y texturizado con laterales degradados.', 30, 40, '/uploads/corte-crop.jpg', 5, 1),
(6, 2, 'Corte americano', 'Laterales en degradado y volumen peinado arriba.', 30, 40, '/uploads/corte-americano.jpg', 6, 0),
(7, 2, 'Corte moderno texturizado', 'Textura natural arriba y laterales marcados.', 35, 45, '/uploads/corte-moderno.jpg', 7, 0),
(8, 3, 'Perfilado de barba', 'Afilado y perfilado de barba con máquina y navaja.', 20, 20, '/uploads/barba.svg', 8, 0),
(9, 3, 'Afeitado con navaja', 'Afeitado clásico con navaja.', 25, 30, '/uploads/barba.svg', 9, 0),
(10, 3, 'Corte + barba', 'El combo completo: corte a elección y barba.', 45, 60, '/uploads/corte-americano.jpg', 10, 0);

INSERT INTO horarios (dia_semana, atiende, abre, cierra) VALUES
(0, 0, '09:00:00', '19:00:00'), (1, 1, '09:00:00', '19:00:00'), (2, 1, '09:00:00', '19:00:00'),
(3, 1, '09:00:00', '19:00:00'), (4, 1, '09:00:00', '19:00:00'), (5, 1, '09:00:00', '19:00:00'),
(6, 1, '09:00:00', '19:00:00');

INSERT INTO promociones (id, ocasion, titulo, descripcion, servicio_id, precio_promo, stock, fecha_inicio, fecha_fin, imagen) VALUES
(1, 'Día del Padre', 'Promo Día del Padre', 'Promoción de ejemplo: el dueño la puede editar o dar de baja.', 3, 24, 20, CURRENT_DATE, (CURRENT_DATE + 30), '/uploads/promo-ejemplo.jpg');

-- reservas del cliente 1: 6 atendidas con pago verificado y 1 con pago pendiente de verificar
INSERT INTO reservas (id, cliente_id, servicio_id, fecha, hora, estado, origen, precio, confirmado_cliente) VALUES
(1, 1, 1, (CURRENT_DATE - 70), '10:00:00', 'atendida', 'web', 20, 1),
(2, 1, 1, (CURRENT_DATE - 55), '10:30:00', 'atendida', 'web', 20, 1),
(3, 1, 10, (CURRENT_DATE - 40), '11:00:00', 'atendida', 'web', 45, 1),
(4, 1, 1, (CURRENT_DATE - 28), '15:00:00', 'atendida', 'web', 20, 1),
(5, 1, 8, (CURRENT_DATE - 18), '16:00:00', 'atendida', 'web', 20, 1),
(6, 1, 1, (CURRENT_DATE - 9), '09:30:00', 'atendida', 'web', 20, 1),
(7, 1, 3, (CURRENT_DATE - 2), '17:00:00', 'atendida', 'web', 30, 0),
(8, 1, 3, (CURRENT_DATE + 2), '10:00:00', 'pendiente', 'web', 30, 0);

-- reservas del cliente 2 (presencial, sin internet)
INSERT INTO reservas (id, cliente_id, servicio_id, fecha, hora, estado, origen, precio, confirmado_cliente) VALUES
(9, 2, 2, (CURRENT_DATE - 30), '12:00:00', 'atendida', 'presencial', 15, 1),
(10, 2, 2, (CURRENT_DATE - 15), '12:30:00', 'atendida', 'presencial', 15, 1),
(11, 2, 1, (CURRENT_DATE - 5), '13:00:00', 'atendida', 'presencial', 20, 1);

INSERT INTO pagos (reserva_id, metodo, monto, referencia, estado, registrado_por, dia, verificado_en, verificado_por) VALUES
(1, 'efectivo', 20, NULL, 'verificado', 'dueno', (CURRENT_DATE - 70), NOW(), 1),
(2, 'qr', 20, 'op-1001', 'verificado', 'cliente', (CURRENT_DATE - 55), NOW(), 1),
(3, 'efectivo', 45, NULL, 'verificado', 'dueno', (CURRENT_DATE - 40), NOW(), 1),
(4, 'transferencia', 20, 'op-1002', 'verificado', 'cliente', (CURRENT_DATE - 28), NOW(), 1),
(5, 'efectivo', 20, NULL, 'verificado', 'dueno', (CURRENT_DATE - 18), NOW(), 1),
(6, 'qr', 20, 'op-1003', 'verificado', 'cliente', (CURRENT_DATE - 9), NOW(), 1),
(7, 'qr', 30, 'op-1004', 'pendiente', 'cliente', (CURRENT_DATE - 2), NULL, NULL),
(9, 'efectivo', 15, NULL, 'verificado', 'dueno', (CURRENT_DATE - 30), NOW(), 1),
(10, 'efectivo', 15, NULL, 'verificado', 'dueno', (CURRENT_DATE - 15), NOW(), 1),
(11, 'efectivo', 20, NULL, 'verificado', 'dueno', (CURRENT_DATE - 5), NOW(), 1);

INSERT INTO comentarios (usuario_id, autor, texto, visible) VALUES
(3, 'Cliente 1', 'Muy buena atención, el corte quedó como lo pedí y sin apuro.', 1),
(NULL, 'Cliente 2', 'Fui con mi hijo y mi papá, a los dos los atendieron con paciencia.', 1),
(NULL, 'Cliente 3', 'Buen precio y se puede reservar desde el celular.', 1),
(3, 'Cliente 4', 'Comentario de prueba pendiente de aprobación por el dueño.', 0);

INSERT INTO galeria (titulo, imagen, orden) VALUES
('Fade con líneas', '/uploads/corte-fade.jpg', 1), ('Crop con diseño', '/uploads/corte-crop.jpg', 2),
('Degradado con barba', '/uploads/corte-degradado.jpg', 3), ('Corte americano', '/uploads/corte-americano.jpg', 4),
('Texturizado con diseño', '/uploads/corte-moderno.jpg', 5), ('Corte cadete', '/uploads/corte-cadete.jpg', 6),
('Corte escolar', '/uploads/corte-escolar.jpg', 7);

INSERT INTO fidelidad_reglas (id, activo, titulo, visitas_por_premio, criterio, vigencia_meses, maximo_acumulado, confirmar_dias) VALUES
(1, 1, 'Tarjeta de fidelidad', 5, 'mas_comun', 6, 3, 3);

INSERT INTO fidelidad_textos (texto, orden) VALUES
('Cada 5 atenciones pagadas y verificadas por la barbería ganas 1 premio: la atención número 6 es gratis.', 1),
('El premio es para el servicio que más pediste en esas visitas. Si hay empate, se toma el de menor precio.', 2),
('No es obligatorio canjear: el premio se acumula y lo puedes usar cuando quieras mientras no venza.', 3),
('Si acumulas varios premios se suman y puedes canjearlos por un servicio de mayor valor.', 4),
('El premio es personal: no se transfiere a otra persona ni se cambia por dinero.', 5),
('Las atenciones gratis y las que no fueron pagadas no suman visitas.', 6),
('El canje lo aprueba el dueño en la barbería. Cada premio tiene fecha de vencimiento.', 7);

INSERT INTO contenido (clave, valor, grupo, etiqueta, tipo, orden) VALUES
('nombre_negocio', 'Carlitos Barbería', 'negocio', 'Nombre del negocio', 'texto', 1),
('lema', 'Cortes clásicos y modernos para toda la familia', 'negocio', 'Lema', 'texto', 2),
('moneda', 'Bs', 'negocio', 'Moneda', 'texto', 3),
('telefono', '78925504', 'negocio', 'Teléfono', 'texto', 4),
('whatsapp', '59178925504', 'negocio', 'WhatsApp (con codigo de pais)', 'texto', 5),
('direccion', '23 de Marzo 1045, El Alto, Bolivia', 'negocio', 'Dirección', 'texto', 6),
('mapa_src', 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d317.3109477123163!2d-68.20457994725308!3d-16.502509789323575!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x915ede4645fe53bd%3A0xcdefa969069bc80e!2s23%20de%20Marzo%201045%2C%20El%20Alto!5e0!3m2!1ses-419!2sbo!4v1789572735426!5m2!1ses-419!2sbo', 'negocio', 'Mapa (dirección embed)', 'texto', 7),
('mapa_link', 'https://www.google.com/maps/search/?api=1&query=23+de+Marzo+1045+El+Alto', 'negocio', 'Enlace de cómo llegar', 'texto', 8),
('intervalo_min', '30', 'negocio', 'Minutos entre turnos', 'texto', 9),
('logo', '/uploads/logo.jpeg', 'negocio', 'Logo', 'imagen', 10),
('texto_presencial', 'No necesitas internet: puedes venir directo y te atendemos por orden de llegada, o llamar o escribir por WhatsApp para agendar.', 'negocio', 'Mensaje para clientes sin internet', 'parrafo', 11),
('hero_etiqueta', 'Barbería · El Alto', 'inicio', 'Inicio: etiqueta superior', 'texto', 20),
('hero_titulo', 'El oficio de', 'inicio', 'Inicio: título', 'texto', 21),
('hero_resaltado', 'afinar detalles', 'inicio', 'Inicio: título resaltado', 'texto', 22),
('hero_texto', 'En Carlitos Barbería te atiende Carlos en persona, sin apuro y cuidando cada detalle del corte.', 'inicio', 'Inicio: texto', 'parrafo', 23),
('hero_imagen', '/uploads/corte-fade.jpg', 'inicio', 'Inicio: foto principal', 'imagen', 24),
('servicios_etiqueta', 'Lo que hacemos', 'inicio', 'Servicios: etiqueta', 'texto', 30),
('servicios_titulo', 'Nuestros servicios', 'inicio', 'Servicios: título', 'texto', 31),
('servicios_texto', 'Clásicos, modernos y barba. Elige uno para ver todos los cortes de esa categoría.', 'inicio', 'Servicios: texto', 'parrafo', 32),
('exp_etiqueta', 'La experiencia', 'inicio', 'Experiencia: etiqueta', 'texto', 40),
('exp_titulo', 'Un corte hecho con calma', 'inicio', 'Experiencia: título', 'texto', 41),
('exp_texto', 'Carlos atiende a cada cliente él mismo, uno por uno. Eso significa tiempo para escuchar qué quieres y cuidar los detalles del acabado.', 'inicio', 'Experiencia: texto', 'parrafo', 42),
('exp_foto1', '/uploads/corte-moderno.jpg', 'inicio', 'Experiencia: foto 1 (corte)', 'imagen', 43),
('exp_foto1_texto', 'Corte moderno', 'inicio', 'Experiencia: texto foto 1', 'texto', 44),
('exp_foto2', '/uploads/carlos.jpeg', 'inicio', 'Experiencia: foto 2 (barbero)', 'imagen', 45),
('exp_foto2_texto', 'Carlos · barbero', 'inicio', 'Experiencia: texto foto 2', 'texto', 46),
('exp_sello', 'Carlitos El Alto Bolivia', 'inicio', 'Experiencia: texto del sello', 'texto', 47),
('dest_etiqueta', 'Catálogo', 'inicio', 'Destacados: etiqueta', 'texto', 50),
('dest_titulo', 'Cortes destacados', 'inicio', 'Destacados: título', 'texto', 51),
('dest_texto', 'Una selección de nuestros cortes. En el catálogo completo ves todos los precios y tiempos.', 'inicio', 'Destacados: texto', 'parrafo', 52),
('comp_etiqueta', 'Compara', 'inicio', 'Comparador: etiqueta', 'texto', 60),
('comp_titulo', 'Desliza y compara', 'inicio', 'Comparador: título', 'texto', 61),
('comp_texto', 'Arrastra la barra dorada para comparar dos fotos de trabajos de la barbería.', 'inicio', 'Comparador: texto', 'parrafo', 62),
('comp_foto_izq', '/uploads/corte-crop.jpg', 'inicio', 'Comparador: foto izquierda', 'imagen', 63),
('comp_texto_izq', 'Crop', 'inicio', 'Comparador: texto izquierda', 'texto', 64),
('comp_foto_der', '/uploads/corte-fade.jpg', 'inicio', 'Comparador: foto derecha', 'imagen', 65),
('comp_texto_der', 'Fade', 'inicio', 'Comparador: texto derecha', 'texto', 66),
('barbero_nombre', 'Carlos Daniel Pocoata Quispe', 'barbero', 'Barbero: nombre', 'texto', 70),
('barbero_edad', '25', 'barbero', 'Barbero: edad', 'texto', 71),
('barbero_foto', '/uploads/carlos.jpeg', 'barbero', 'Barbero: foto', 'imagen', 72),
('barbero_saludo', 'Hola, soy Carlos', 'barbero', 'Barbero: saludo', 'texto', 73),
('barbero_cita', 'Mi idea es que la barbería sea accesible para toda la familia, con precios económicos y buena atención.', 'barbero', 'Barbero: cita', 'parrafo', 74),
('barbero_texto1', 'Empecé a cortar cabello por curiosidad, practicando con familiares y amigos. Con el tiempo fui aprendiendo técnicas clásicas y también los cortes modernos que se usan ahora, hasta que decidí abrir Carlitos Barbería en El Alto.', 'barbero', 'Barbero: párrafo 1', 'parrafo', 75),
('barbero_texto2', 'Hoy atiendo yo mismo a cada cliente, sin apuro, cuidando cada detalle del corte. Trabajo cortes clásicos como el cadete o el escolar, y también cortes modernos como el fade, el degradado con diseño, el crop y el corte americano.', 'barbero', 'Barbero: párrafo 2', 'parrafo', 76),
('barbero_texto3', 'Mi idea es que la barbería sea accesible para toda la familia: niños, jóvenes, adultos y adultos mayores, con precios económicos y buena atención.', 'barbero', 'Barbero: párrafo 3', 'parrafo', 77),
('barbero_firma', 'Carlos D. Pocoata', 'barbero', 'Barbero: firma', 'texto', 78),
('barbero_cargo', 'Barbero y dueño de la barbería', 'barbero', 'Barbero: cargo', 'texto', 79),
('opiniones_etiqueta', 'Opiniones', 'paginas', 'Opiniones: etiqueta', 'texto', 90),
('opiniones_titulo', 'Lo que dicen nuestros clientes', 'paginas', 'Opiniones: título', 'texto', 91),
('cortes_titulo', 'Cortes y servicios', 'paginas', 'Cortes: título', 'texto', 92),
('cortes_texto', 'Elige tu estilo. Los precios son referenciales y se confirman al reservar.', 'paginas', 'Cortes: texto', 'parrafo', 93),
('promos_titulo', 'Promociones', 'paginas', 'Promociones: título', 'texto', 94),
('promos_texto', 'Precios especiales por tiempo limitado y hasta agotar stock.', 'paginas', 'Promociones: texto', 'parrafo', 95),
('galeria_titulo', 'Fotos reales', 'paginas', 'Galería: título', 'texto', 96),
('galeria_texto', 'Trabajos hechos en la barbería. Toca una foto para verla en grande.', 'paginas', 'Galería: texto', 'parrafo', 97),
('ubicacion_titulo', 'Ubicación', 'paginas', 'Ubicación: título', 'texto', 98),
('ubicacion_texto', 'Estamos en El Alto. Te esperamos con cita previa o por orden de llegada.', 'paginas', 'Ubicación: texto', 'parrafo', 99),
('cierre_titulo', '¿Listo para tu', 'paginas', 'Cierre: título', 'texto', 100),
('cierre_resaltado', 'próximo corte?', 'paginas', 'Cierre: título resaltado', 'texto', 101),
('cierre_texto', 'Elige servicio, fecha y hora, y llega sin esperas.', 'paginas', 'Cierre: texto', 'parrafo', 102);


-- los datos de prueba traen id fijo: se ajusta el contador de cada tabla
SELECT setval(pg_get_serial_sequence('usuarios','id'), (SELECT MAX(id) FROM usuarios));
SELECT setval(pg_get_serial_sequence('clientes','id'), (SELECT MAX(id) FROM clientes));
SELECT setval(pg_get_serial_sequence('categorias','id'), (SELECT MAX(id) FROM categorias));
SELECT setval(pg_get_serial_sequence('servicios','id'), (SELECT MAX(id) FROM servicios));
SELECT setval(pg_get_serial_sequence('promociones','id'), (SELECT MAX(id) FROM promociones));
SELECT setval(pg_get_serial_sequence('reservas','id'), (SELECT MAX(id) FROM reservas));

-- seguridad: el backend entra con su propia conexion; con rls activo la api publica de supabase no ve estas tablas
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE intentos_login ENABLE ROW LEVEL SECURITY;
ALTER TABLE recuperaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE horarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE bloqueos ENABLE ROW LEVEL SECURITY;
ALTER TABLE promociones ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagos ENABLE ROW LEVEL SECURITY;
ALTER TABLE cierres_caja ENABLE ROW LEVEL SECURITY;
ALTER TABLE comentarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE galeria ENABLE ROW LEVEL SECURITY;
ALTER TABLE contenido ENABLE ROW LEVEL SECURITY;
ALTER TABLE fidelidad_reglas ENABLE ROW LEVEL SECURITY;
ALTER TABLE fidelidad_textos ENABLE ROW LEVEL SECURITY;
ALTER TABLE fidelidad_premios ENABLE ROW LEVEL SECURITY;
ALTER TABLE fidelidad_canjes ENABLE ROW LEVEL SECURITY;
ALTER TABLE fidelidad_ajustes ENABLE ROW LEVEL SECURITY;
ALTER TABLE bitacora ENABLE ROW LEVEL SECURITY;
ALTER TABLE captchas ENABLE ROW LEVEL SECURITY;
