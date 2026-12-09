//req 10 decoradores para permisos por rol
import { SetMetadata, createParamDecorator, ExecutionContext } from '@nestjs/common';

export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
export const Publico = () => SetMetadata('publico', true);
export const UsuarioActual = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest().usuario;
});
