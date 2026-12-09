//req 10 guardia global: revisa el token y el rol de cada ruta
import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwt: JwtService,
  ) {}

  canActivate(contexto: ExecutionContext): boolean {
    const peticion = contexto.switchToHttp().getRequest();
    const donde = [contexto.getHandler(), contexto.getClass()];
    const publico = this.reflector.getAllAndOverride<boolean>('publico', donde);

    // si trae token se lee el usuario (aunque la ruta sea publica)
    const token = (peticion.headers.authorization ?? '').replace('Bearer ', '');
    if (token) {
      try {
        peticion.usuario = this.jwt.verify(token);
      } catch {
        peticion.usuario = null;
      }
    }
    if (publico) return true;

    if (!peticion.usuario) throw new UnauthorizedException('debes iniciar sesion');
    const roles = this.reflector.getAllAndOverride<string[]>('roles', donde);
    if (roles && !roles.includes(peticion.usuario.rol)) {
      throw new ForbiddenException('no tienes permiso para esto');
    }
    return true;
  }
}
