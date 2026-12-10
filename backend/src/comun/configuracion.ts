//req 5 valores del servidor (se cambian con variables de entorno)
export const JWT_SECRET = process.env.JWT_SECRET ?? 'cambiar-esta-clave-en-produccion';
export const BD = {
  url: process.env.DATABASE_URL,
  host: process.env.BD_HOST ?? 'localhost',
  port: Number(process.env.BD_PORT ?? 5432),
  database: process.env.BD_NOMBRE ?? 'barberia',
  username: process.env.BD_USUARIO ?? 'postgres',
  password: process.env.BD_CLAVE ?? '',
  ssl: process.env.BD_SSL === 'si',
  pool: Number(process.env.BD_POOL ?? 5),
};
//req 3 fotos subidas: si hay datos de supabase storage se guardan ahi, si no en la carpeta uploads
export const STORAGE = {
  url: process.env.SUPABASE_URL,
  clave: process.env.SUPABASE_SERVICE_KEY,
  bucket: process.env.SUPABASE_BUCKET ?? 'fotos',
};
//req 11 intentos de login permitidos y minutos de bloqueo
export const BLOQUEO_INTENTOS = 3;
export const BLOQUEO_MINUTOS = 2;
//req 12 si es true la api devuelve el codigo de recuperacion (solo para pruebas, sin correo)
export const MOSTRAR_CODIGO = process.env.MOSTRAR_CODIGO === 'si';
//req 12 cuenta de gmail que envia los codigos (la clave es una contrasena de aplicacion de 16 letras)
export const CORREO = {
  usuario: process.env.CORREO_USUARIO,
  host: process.env.CORREO_HOST ?? 'smtp.gmail.com',
  puerto: Number(process.env.CORREO_PUERTO ?? 465),
  clave: (process.env.CORREO_CLAVE ?? '').replace(/\s/g, ''),
};
//req 10 solo para probar con postman: con captcha_pruebas=si se acepta el texto prueba en cualquier captcha
export const CAPTCHA_PRUEBAS = process.env.CAPTCHA_PRUEBAS === 'si';
