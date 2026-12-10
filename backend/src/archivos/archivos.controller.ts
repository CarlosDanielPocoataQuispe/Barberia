//req 3 subir fotos (galeria, servicios, promociones, contenido). solo el dueño
import { BadRequestException, Controller, InternalServerErrorException, Post, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import multer from 'multer';
import { mkdir, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { Roles } from '../comun/roles.decorator.js';
import { STORAGE } from '../comun/configuracion.js';

@ApiTags('archivos')
@ApiBearerAuth()
@Roles('dueno')
@Controller('archivos')
export class ArchivosController {
  // post /archivos (form-data, campo "archivo")
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['archivo'], properties: { archivo: { type: 'string', format: 'binary' } } } })
  @UseInterceptors(
    FileInterceptor('archivo', {
      storage: multer.memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_peticion, archivo, devolver) => {
        const permitido = /\.(jpe?g|png|webp|gif|svg)$/i.test(archivo.originalname);
        devolver(permitido ? null : new BadRequestException('solo imagenes jpg, png, webp, gif o svg'), permitido);
      },
    }),
  )
  async subir(@UploadedFile() archivo: Express.Multer.File, @Req() peticion: any) {
    if (!archivo) throw new BadRequestException('falta el archivo');
    const nombre = Date.now() + '-' + Math.round(Math.random() * 1e6) + extname(archivo.originalname).toLowerCase();

    //req 17 en linea las fotos van a supabase storage (el disco del servidor no se conserva)
    if (STORAGE.url && STORAGE.clave) {
      const respuesta = await fetch(`${STORAGE.url}/storage/v1/object/${STORAGE.bucket}/${nombre}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${STORAGE.clave}`, apikey: STORAGE.clave, 'Content-Type': archivo.mimetype },
        body: new Uint8Array(archivo.buffer),
      });
      if (!respuesta.ok) throw new InternalServerErrorException('no se pudo guardar la imagen');
      return { url: `${STORAGE.url}/storage/v1/object/public/${STORAGE.bucket}/${nombre}` };
    }

    //req 3 en tu computadora se guardan en la carpeta uploads
    await mkdir('uploads', { recursive: true });
    await writeFile(join('uploads', nombre), archivo.buffer);
    return { url: `${peticion.protocol}://${peticion.get('host')}/uploads/${nombre}` };
  }
}
