//req 9 contrasena encriptada, req 10 login con captcha y jwt, req 11 bloqueo, req 12 recuperar, req 13 log de acceso
import { BadRequestException, HttpException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { BitacoraService } from '../bitacora/bitacora.service.js';
import { CaptchaService } from './captcha.service.js';
import { LoginDto, RegistroDto, RecuperarDto, RestablecerDto, CambiarContrasenaDto } from './dto/auth.dto.js';
import { BLOQUEO_INTENTOS, BLOQUEO_MINUTOS, MOSTRAR_CODIGO } from '../comun/configuracion.js';
import { enviarCodigo } from '../comun/correo.js';
import { fuerzaPassword } from '../comun/utilidades.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario) private usuarios: Repository<Usuario>,
    private ds: DataSource,
    private jwt: JwtService,
    private captcha: CaptchaService,
    private bitacora: BitacoraService,
  ) {}

  nuevoCaptcha() {
    return this.captcha.crear();
  }

  //req 9 no se acepta una contrasena debil
  private revisarContrasena(contrasena: string) {
    if (fuerzaPassword(contrasena).nivel === 'debil') {
      throw new BadRequestException('la contrasena es debil: usa mayusculas, minusculas, numeros y simbolos');
    }
  }

  // arma el token y los datos que ve el frontend
  private async respuestaSesion(usuario: Usuario) {
    const [cliente] = await this.ds.query('SELECT id FROM clientes WHERE usuario_id = ?', [usuario.id]);
    const datos = {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      celular: usuario.celular,
      rol: usuario.rol,
      cliente_id: cliente ? cliente.id : null,
    };
    return { token: this.jwt.sign(datos), usuario: datos };
  }

  //req 10 login con captcha, req 11 bloqueo despues de 3 intentos
  async login(dto: LoginDto, peticion: any) {
    const correo = dto.correo.trim().toLowerCase();
    if (!(await this.captcha.verificar(dto.captcha_id, dto.captcha_texto))) {
      throw new BadRequestException('el codigo captcha no coincide');
    }

    // si el bloqueo ya termino se limpia
    await this.ds.query(
      'UPDATE intentos_login SET intentos = 0, bloqueado_hasta = NULL WHERE correo = ? AND bloqueado_hasta <= LOCALTIMESTAMP(0)',
      [correo],
    );
    const [bloqueo] = await this.ds.query(
      `SELECT CEIL(EXTRACT(EPOCH FROM (bloqueado_hasta - LOCALTIMESTAMP(0))) / 60)::int AS minutos
       FROM intentos_login WHERE correo = ? AND bloqueado_hasta > LOCALTIMESTAMP(0)`,
      [correo],
    );
    if (bloqueo) {
      throw new HttpException(`acceso bloqueado temporalmente, intenta en ${bloqueo.minutos} min`, 429);
    }

    const usuario = await this.usuarios.findOneBy({ correo });
    const claveCorrecta = usuario ? await bcrypt.compare(dto.contrasena, usuario.contrasena) : false;
    if (!usuario || !claveCorrecta) {
      return await this.falloLogin(correo, peticion);
    }
    if (!usuario.activo) throw new UnauthorizedException('tu cuenta esta desactivada');

    await this.ds.query('DELETE FROM intentos_login WHERE correo = ?', [correo]);
    //req 13 log de ingreso
    await this.bitacora.registrar(correo, 'ingreso', peticion);
    return await this.respuestaSesion(usuario);
  }

  //req 11 cuenta los intentos fallidos
  private async falloLogin(correo: string, peticion: any) {
    await this.ds.query(
      `INSERT INTO intentos_login (correo, intentos) VALUES (?, 1)
       ON CONFLICT (correo) DO UPDATE SET intentos = intentos_login.intentos + 1`,
      [correo],
    );
    const [fila] = await this.ds.query('SELECT intentos FROM intentos_login WHERE correo = ?', [correo]);
    if (fila.intentos >= BLOQUEO_INTENTOS) {
      await this.ds.query(
        `UPDATE intentos_login SET intentos = 0, bloqueado_hasta = LOCALTIMESTAMP(0) + (?::int * INTERVAL '1 minute') WHERE correo = ?`,
        [BLOQUEO_MINUTOS, correo],
      );
      await this.bitacora.registrar(correo, 'bloqueo', peticion);
      throw new HttpException(`superaste ${BLOQUEO_INTENTOS} intentos, acceso bloqueado por ${BLOQUEO_MINUTOS} minutos`, 429);
    }
    await this.bitacora.registrar(correo, 'intento fallido', peticion);
    const quedan = BLOQUEO_INTENTOS - fila.intentos;
    throw new UnauthorizedException(`correo o contrasena incorrectos, te quedan ${quedan} intento(s)`);
  }

  //req 9 y req 10 registro de un cliente nuevo
  async registro(dto: RegistroDto, peticion: any) {
    const correo = dto.correo.trim().toLowerCase();
    this.revisarContrasena(dto.contrasena);
    if (await this.usuarios.findOneBy({ correo })) throw new BadRequestException('ya existe una cuenta con ese correo');

    const hash = await bcrypt.hash(dto.contrasena, 10);
    const usuario = await this.usuarios.save({
      nombre: dto.nombre.trim(),
      celular: dto.celular,
      correo,
      contrasena: hash,
      rol: 'cliente',
    });

    // si la barberia ya tenia anotado a este cliente por su celular (atendido sin internet), se une
    const [existente] = await this.ds.query(
      'SELECT id FROM clientes WHERE celular = ? AND usuario_id IS NULL AND eliminado = 0 LIMIT 1',
      [dto.celular],
    );
    if (existente) {
      await this.ds.query('UPDATE clientes SET usuario_id = ? WHERE id = ?', [usuario.id, existente.id]);
    } else {
      await this.ds.query('INSERT INTO clientes (usuario_id, nombre, celular) VALUES (?, ?, ?)', [
        usuario.id,
        usuario.nombre,
        usuario.celular,
      ]);
    }
    await this.bitacora.registrar(correo, 'ingreso', peticion);
    return await this.respuestaSesion(usuario);
  }

  //req 13 log de salida
  async salir(usuario: any, peticion: any) {
    await this.bitacora.registrar(usuario.correo, 'salida', peticion);
    return { mensaje: 'sesion cerrada' };
  }

  async yo(usuario: any) {
    const datos = await this.usuarios.findOneBy({ id: usuario.id });
    if (!datos) throw new NotFoundException('usuario no existe');
    return await this.respuestaSesion(datos);
  }

  //req 12 recuperar contrasena: paso 1, se crea un codigo de 6 digitos
  async recuperar(dto: RecuperarDto, peticion: any) {
    const correo = dto.correo.trim().toLowerCase();
    const mensaje = 'si el correo existe te enviamos un codigo de 6 digitos que vence en 10 minutos. revisa tambien la carpeta de spam';
    const usuario = await this.usuarios.findOneBy({ correo });
    if (!usuario || !usuario.activo) return { mensaje };

    //req 12 maximo 3 codigos vigentes por correo (evita llenar la bandeja de alguien)
    const [vigentes] = await this.ds.query('SELECT COUNT(*) AS total FROM recuperaciones WHERE correo = ? AND vence_en > LOCALTIMESTAMP(0)', [correo]);
    if (vigentes.total >= 3) return { mensaje };

    const codigo = String(Math.floor(100000 + Math.random() * 900000));
    const hash = await bcrypt.hash(codigo, 8);
    await this.ds.query(`INSERT INTO recuperaciones (correo, codigo, vence_en) VALUES (?, ?, LOCALTIMESTAMP(0) + INTERVAL '10 minutes')`, [
      correo,
      hash,
    ]);
    await this.bitacora.registrar(correo, 'recuperacion', peticion);
    //req 12 el codigo se envia por correo. solo en pruebas (MOSTRAR_CODIGO=si) tambien se devuelve en la respuesta
    await enviarCodigo(correo, usuario.nombre, codigo);
    return MOSTRAR_CODIGO ? { mensaje, codigo } : { mensaje };
  }

  //req 12 paso 2: se cambia la contrasena con el codigo
  async restablecer(dto: RestablecerDto, peticion: any) {
    const correo = dto.correo.trim().toLowerCase();
    this.revisarContrasena(dto.contrasena);
    //req 12 el codigo se puede intentar 5 veces: despues se anula y hay que pedir otro
    const [fila] = await this.ds.query(
      'SELECT id, codigo FROM recuperaciones WHERE correo = ? AND usado = 0 AND intentos < 5 AND vence_en > LOCALTIMESTAMP(0) ORDER BY id DESC LIMIT 1',
      [correo],
    );
    if (!fila) throw new BadRequestException('codigo incorrecto o vencido');
    if (!(await bcrypt.compare(dto.codigo, fila.codigo))) {
      await this.ds.query('UPDATE recuperaciones SET intentos = intentos + 1 WHERE id = ?', [fila.id]);
      throw new BadRequestException('codigo incorrecto o vencido');
    }
    const hash = await bcrypt.hash(dto.contrasena, 10);
    await this.ds.query('UPDATE usuarios SET contrasena = ? WHERE correo = ?', [hash, correo]);
    await this.ds.query('UPDATE recuperaciones SET usado = 1 WHERE id = ?', [fila.id]);
    await this.bitacora.registrar(correo, 'contrasena cambiada', peticion);
    return { mensaje: 'contrasena actualizada' };
  }

  async cambiarContrasena(usuario: any, dto: CambiarContrasenaDto) {
    const datos = await this.usuarios.findOneBy({ id: usuario.id });
    if (!(await bcrypt.compare(dto.actual, datos.contrasena))) throw new BadRequestException('la contrasena actual no es correcta');
    this.revisarContrasena(dto.nueva);
    datos.contrasena = await bcrypt.hash(dto.nueva, 10);
    await this.usuarios.save(datos);
    return { mensaje: 'contrasena actualizada' };
  }
}
