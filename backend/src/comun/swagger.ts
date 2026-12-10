//req 15 completa la documentacion de swagger: un resumen por ruta y quien puede usarla (se lee de los permisos reales)
import 'reflect-metadata';
import { AppController } from '../app.controller.js';
import { ArchivosController } from '../archivos/archivos.controller.js';
import { AuthController } from '../auth/auth.controller.js';
import { BitacoraController } from '../bitacora/bitacora.controller.js';
import { CategoriasController } from '../categorias/categorias.controller.js';
import { ClientesController } from '../clientes/clientes.controller.js';
import { ComentariosController } from '../comentarios/comentarios.controller.js';
import { ContenidoController } from '../contenido/contenido.controller.js';
import { FidelidadController } from '../fidelidad/fidelidad.controller.js';
import { GaleriaController } from '../galeria/galeria.controller.js';
import { HorariosController } from '../horarios/horarios.controller.js';
import { PagosController } from '../pagos/pagos.controller.js';
import { PromocionesController } from '../promociones/promociones.controller.js';
import { ReportesController } from '../reportes/reportes.controller.js';
import { ReservasController } from '../reservas/reservas.controller.js';
import { ServiciosController } from '../servicios/servicios.controller.js';
import { SistemaController } from '../sistema/sistema.controller.js';
import { UsuariosController } from '../usuarios/usuarios.controller.js';

const CONTROLADORES: any[] = [
  AppController, ArchivosController, AuthController, BitacoraController, CategoriasController, ClientesController,
  ComentariosController, ContenidoController, FidelidadController, GaleriaController, HorariosController, PagosController,
  PromocionesController, ReportesController, ReservasController, ServiciosController, SistemaController, UsuariosController,
];

const NOMBRES_ROL: Record<string, string> = { dueno: 'dueño', programador: 'programador', cliente: 'cliente' };

const RESUMENES: Record<string, string> = {
  AppController_raiz: 'Comprueba que el servidor esta encendido',
  AuthController_captcha: 'Genera una imagen captcha (vence en 5 minutos y se usa una sola vez)',
  AuthController_login: 'Inicia sesion con correo, contrasena y captcha. Bloquea la cuenta tras 3 intentos fallidos',
  AuthController_registro: 'Registra un cliente nuevo y valida la fuerza de su contrasena',
  AuthController_recuperar: 'Envia al correo un codigo de 6 digitos para recuperar la contrasena',
  AuthController_restablecer: 'Cambia la contrasena usando el codigo recibido por correo',
  AuthController_salir: 'Cierra la sesion y registra la salida en la bitacora',
  AuthController_yo: 'Devuelve los datos de quien tiene la sesion iniciada',
  AuthController_cambiarContrasena: 'Cambia la contrasena de quien tiene la sesion iniciada',
  BitacoraController_listar: 'Lista la bitacora de accesos (ultimos 300 eventos)',
  UsuariosController_listar: 'Lista todos los usuarios del sistema',
  UsuariosController_crear: 'Crea un usuario del personal',
  UsuariosController_estado: 'Activa o desactiva un usuario',
  UsuariosController_restablecer: 'Genera una contrasena temporal para un usuario',
  ClientesController_buscar: 'Busca clientes por nombre o celular',
  ClientesController_crear: 'Registra un cliente (atencion presencial)',
  ClientesController_actualizar: 'Actualiza los datos de un cliente',
  ClientesController_historial: 'Historial de atenciones de un cliente',
  CategoriasController_publicas: 'Lista las categorias visibles',
  CategoriasController_create: 'Crea una categoria',
  CategoriasController_todas: 'Lista todas las categorias para administrarlas',
  CategoriasController_update: 'Actualiza una categoria',
  CategoriasController_remove: 'Elimina una categoria (eliminacion logica)',
  ServiciosController_publicos: 'Lista los servicios visibles',
  ServiciosController_create: 'Crea un servicio',
  ServiciosController_todos: 'Lista todos los servicios para administrarlos',
  ServiciosController_update: 'Actualiza un servicio',
  ServiciosController_remove: 'Elimina un servicio (eliminacion logica)',
  HorariosController_obtener: 'Obtiene el horario semanal de atencion',
  HorariosController_guardar: 'Guarda el horario semanal de atencion',
  HorariosController_estado: 'Indica el estado de atencion actual de la barberia',
  HorariosController_disponibles: 'Lista las horas libres de un dia',
  HorariosController_bloqueos: 'Lista los bloqueos de fechas y horas',
  HorariosController_crearBloqueo: 'Bloquea una fecha u hora para que no se pueda reservar',
  HorariosController_quitarBloqueo: 'Quita un bloqueo',
  PromocionesController_vigentes: 'Lista las promociones vigentes con stock',
  PromocionesController_create: 'Crea una promocion',
  PromocionesController_todas: 'Lista todas las promociones para administrarlas',
  PromocionesController_findOne: 'Detalle de una promocion',
  PromocionesController_update: 'Actualiza una promocion',
  PromocionesController_remove: 'Elimina una promocion (eliminacion logica)',
  PromocionesController_pausar: 'Pausa o reactiva una promocion',
  ReservasController_crear: 'El cliente reserva un turno (puede usar una promocion)',
  ReservasController_listar: 'Lista las reservas con filtros de periodo y estado',
  ReservasController_mias: 'Lista las reservas del cliente con sesion iniciada',
  ReservasController_editar: 'El cliente cambia servicio, fecha u hora de su reserva',
  ReservasController_confirmarAtencion: 'El cliente confirma que lo atendieron',
  ReservasController_cancelar: 'Cancela una reserva (el cliente la suya, el dueno cualquiera)',
  ReservasController_presencial: 'Registra una atencion presencial',
  ReservasController_cambiarEstado: 'Cambia el estado de una reserva',
  ReservasController_eliminar: 'Elimina una reserva (eliminacion logica)',
  FidelidadController_reglas: 'Reglas publicas de la tarjeta de fidelidad',
  FidelidadController_guardarReglas: 'Guarda las reglas de la tarjeta de fidelidad',
  FidelidadController_miResumen: 'Visitas y premios del cliente con sesion iniciada',
  FidelidadController_aviso: 'Aviso de fidelidad para el cliente',
  FidelidadController_canjear: 'El cliente solicita canjear sus premios por un servicio',
  FidelidadController_canjes: 'Lista las solicitudes de canje por estado',
  FidelidadController_cancelar: 'El cliente cancela una solicitud de canje',
  FidelidadController_resumenCliente: 'Visitas y premios de un cliente',
  FidelidadController_canjearPorCliente: 'El dueno registra un canje para un cliente',
  FidelidadController_aprobar: 'Aprueba una solicitud de canje',
  FidelidadController_rechazar: 'Rechaza una solicitud de canje con un motivo',
  FidelidadController_ajustar: 'Suma o resta visitas a un cliente con un motivo',
  FidelidadController_textos: 'Lista los textos explicativos de la tarjeta',
  FidelidadController_crearTexto: 'Agrega un texto explicativo',
  FidelidadController_actualizarTexto: 'Edita un texto explicativo',
  FidelidadController_quitarTexto: 'Quita un texto explicativo',
  PagosController_avisar: 'El cliente avisa que pago una reserva',
  PagosController_cobrar: 'El dueno registra el cobro de una reserva',
  PagosController_pendientes: 'Lista los pagos pendientes de verificar',
  PagosController_verificar: 'Verifica un pago avisado por el cliente',
  PagosController_rechazar: 'Rechaza un pago avisado por el cliente',
  PagosController_caja: 'Resumen de la caja de un dia',
  PagosController_cerrar: 'Cierra la caja de un dia',
  PagosController_cierres: 'Lista los cierres de caja anteriores',
  ComentariosController_publicos: 'Lista los comentarios aprobados',
  ComentariosController_crear: 'El cliente deja un comentario (queda pendiente de aprobacion)',
  ComentariosController_todos: 'Lista todos los comentarios para moderarlos',
  ComentariosController_mostrar: 'Muestra u oculta un comentario',
  ComentariosController_remove: 'Elimina un comentario (eliminacion logica)',
  GaleriaController_publicas: 'Lista las fotos visibles de la galeria',
  GaleriaController_create: 'Agrega una foto a la galeria',
  GaleriaController_todas: 'Lista todas las fotos para administrarlas',
  GaleriaController_update: 'Actualiza una foto de la galeria',
  GaleriaController_remove: 'Elimina una foto (eliminacion logica)',
  ContenidoController_obtener: 'Textos e imagenes del sitio',
  ContenidoController_editable: 'Textos e imagenes del sitio con sus etiquetas para editarlos',
  ContenidoController_guardar: 'Guarda los textos e imagenes del sitio',
  ArchivosController_subir: 'Sube una imagen y devuelve su direccion',
  ReportesController_estadisticas: 'Indicadores y datos de los graficos: ingresos, asistencia y servicios del periodo',
  ReportesController_pdf: 'Reporte de gestion en PDF: resumen, ingresos, servicios, asistencia, clientes y detalle de cobros',
  ReportesController_csv: 'Detalle de cobros del periodo en CSV para Excel',
  SistemaController_estado: 'Estado del sistema: base de datos y cantidad de registros',
  SistemaController_respaldo: 'Descarga un respaldo de los datos en JSON',
};

function acceso(clase: any, nombre: string) {
  const metodo = clase.prototype[nombre];
  const leer = (clave: string) => Reflect.getMetadata(clave, metodo) ?? Reflect.getMetadata(clave, clase);
  return { publico: !!leer('publico'), roles: (leer('roles') as string[] | undefined) ?? [] };
}

export function completarDocumento(documento: any) {
  const accesos = new Map<string, { publico: boolean; roles: string[] }>();
  for (const clase of CONTROLADORES) {
    for (const nombre of Object.getOwnPropertyNames(clase.prototype)) {
      if (nombre === 'constructor' || typeof clase.prototype[nombre] !== 'function') continue;
      accesos.set(`${clase.name}_${nombre}`, acceso(clase, nombre));
    }
  }
  for (const ruta of Object.values<any>(documento.paths)) {
    for (const operacion of Object.values<any>(ruta)) {
      const dato = accesos.get(operacion.operationId);
      if (RESUMENES[operacion.operationId]) operacion.summary = RESUMENES[operacion.operationId];
      if (!dato) continue;
      if (dato.publico) {
        operacion.security = [];
        operacion.description = 'Acceso: publico, no necesita iniciar sesion.';
      } else if (dato.roles.length) {
        operacion.description = 'Acceso: solo ' + dato.roles.map((r) => NOMBRES_ROL[r] ?? r).join(' o ') + ' (necesita token).';
      } else {
        operacion.description = 'Acceso: cualquier usuario con la sesion iniciada (necesita token).';
      }
    }
  }
  return documento;
}

//req 15 pagina de la documentacion: en vercel los archivos de swagger no se incluyen en el servidor, por eso se cargan desde internet
const VERSION_UI = '5.34.1';
export const PAGINA_DOCS = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>API de la barberia</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@${VERSION_UI}/swagger-ui.css">
</head>
<body>
<div id="swagger-ui"></div>
<script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@${VERSION_UI}/swagger-ui-bundle.js"></script>
<script>
window.ui = SwaggerUIBundle({ url: '/docs-json', dom_id: '#swagger-ui', persistAuthorization: true, docExpansion: 'none' });
</script>
</body>
</html>`;
