//req 10 captcha: el servidor crea una imagen con 5 letras y las guarda 5 minutos
import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';
import { CAPTCHA_PRUEBAS } from '../comun/configuracion.js';

@Injectable()
export class CaptchaService {
  constructor(private ds: DataSource) {}

  //req 10 el captcha se guarda en la base de datos (el servidor puede reiniciarse o tener varias copias)
  async crear(): Promise<{ id: string; imagen: string }> {
    await this.ds.query('DELETE FROM captchas WHERE vence_en < LOCALTIMESTAMP(0)');

    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let texto = '';
    for (let i = 0; i < 5; i++) texto += letras[Math.floor(Math.random() * letras.length)];
    const id = randomUUID();
    await this.ds.query("INSERT INTO captchas (id, texto, vence_en) VALUES (?, ?, LOCALTIMESTAMP(0) + INTERVAL '5 minutes')", [id, texto]);

    // dibujo svg con lineas y letras inclinadas
    const azar = (n: number) => Math.random() * n;
    let dibujo = '';
    for (let i = 0; i < 6; i++) {
      dibujo += `<line x1="${azar(160)}" y1="${azar(48)}" x2="${azar(160)}" y2="${azar(48)}" stroke="#d4af37" stroke-opacity="0.45"/>`;
    }
    [...texto].forEach((letra, i) => {
      const x = 18 + i * 28;
      dibujo += `<text x="${x}" y="${32 + azar(8) - 4}" font-size="28" font-weight="bold" font-family="Georgia,serif" fill="#f4f1ea" transform="rotate(${azar(40) - 20} ${x} 28)">${letra}</text>`;
    });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="48" viewBox="0 0 160 48"><rect width="160" height="48" fill="#1a1a20"/>${dibujo}</svg>`;
    return { id, imagen: 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64') };
  }

  // cada captcha se puede usar una sola vez
  async verificar(id: string, texto: string): Promise<boolean> {
    const [datos] = await this.ds.query('DELETE FROM captchas WHERE id = ? RETURNING texto, vence_en > LOCALTIMESTAMP(0) AS vigente', [id]);
    if (CAPTCHA_PRUEBAS && String(texto).trim().toUpperCase() === 'PRUEBA') return true;
    return !!datos && datos.vigente && datos.texto === String(texto).trim().toUpperCase();
  }
}
