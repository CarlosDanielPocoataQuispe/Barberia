//req 10 rutas de acceso: captcha, login, registro, recuperar y salir
import { Body, Controller, Get, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Publico, UsuarioActual } from '../comun/roles.decorator.js';
import { AuthService } from './auth.service.js';
import { LoginDto, RegistroDto, RecuperarDto, RestablecerDto, CambiarContrasenaDto } from './dto/auth.dto.js';

@ApiTags('auth')
@ApiBearerAuth()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // get /auth/captcha
  @Publico()
  @Get('captcha')
  captcha() {
    return this.authService.nuevoCaptcha();
  }

  // post /auth/login
  @Publico()
  @Post('login')
  login(@Body() dto: LoginDto, @Req() peticion: any) {
    return this.authService.login(dto, peticion);
  }

  // post /auth/registro
  @Publico()
  @Post('registro')
  registro(@Body() dto: RegistroDto, @Req() peticion: any) {
    return this.authService.registro(dto, peticion);
  }

  //req 12 post /auth/recuperar y post /auth/restablecer
  @Publico()
  @Post('recuperar')
  recuperar(@Body() dto: RecuperarDto, @Req() peticion: any) {
    return this.authService.recuperar(dto, peticion);
  }

  @Publico()
  @Post('restablecer')
  restablecer(@Body() dto: RestablecerDto, @Req() peticion: any) {
    return this.authService.restablecer(dto, peticion);
  }

  @Post('salir')
  salir(@UsuarioActual() usuario: any, @Req() peticion: any) {
    return this.authService.salir(usuario, peticion);
  }

  @Get('yo')
  yo(@UsuarioActual() usuario: any) {
    return this.authService.yo(usuario);
  }

  @Patch('contrasena')
  cambiarContrasena(@UsuarioActual() usuario: any, @Body() dto: CambiarContrasenaDto) {
    return this.authService.cambiarContrasena(usuario, dto);
  }
}
