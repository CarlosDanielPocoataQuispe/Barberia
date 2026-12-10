//req 12 envio del codigo de recuperacion por correo (gmail con contrasena de aplicacion)
import nodemailer from 'nodemailer';
import { CORREO } from './configuracion.js';

export function correoConfigurado(): boolean {
  return !!(CORREO.usuario && CORREO.clave);
}

export async function enviarCodigo(destino: string, nombre: string, codigo: string): Promise<boolean> {
  if (!correoConfigurado()) {
    console.error('req 12 falta CORREO_USUARIO o CORREO_CLAVE: no se envio el codigo');
    return false;
  }
  try {
    const transporte = nodemailer.createTransport({
      host: CORREO.host,
      port: CORREO.puerto,
      secure: CORREO.puerto === 465,
      auth: { user: CORREO.usuario, pass: CORREO.clave },
    });
    await transporte.sendMail({
      from: `"Carlitos Barbería" <${CORREO.usuario}>`,
      to: destino,
      subject: 'Tu código para recuperar la contraseña',
      text:
        `Hola ${nombre},\n\nTu código para recuperar la contraseña es: ${codigo}\n` +
        'Vence en 10 minutos y solo se puede usar una vez.\n\n' +
        'Si no lo pediste tú, ignora este mensaje: tu contraseña no cambia.\n\nCarlitos Barbería',
      html:
        `<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;border:1px solid #d4af37;border-radius:8px">` +
        `<h2 style="margin:0 0 12px;color:#111">Carlitos Barbería</h2>` +
        `<p>Hola ${nombre}, este es tu código para recuperar la contraseña:</p>` +
        `<p style="font-size:34px;letter-spacing:8px;font-weight:bold;text-align:center;margin:18px 0;color:#111">${codigo}</p>` +
        `<p style="color:#555;font-size:14px">Vence en 10 minutos y solo se puede usar una vez.<br>` +
        `Si no lo pediste tú, ignora este mensaje: tu contraseña no cambia.</p></div>`,
    });
    return true;
  } catch (error) {
    console.error('req 12 no se pudo enviar el correo', error);
    return false;
  }
}
