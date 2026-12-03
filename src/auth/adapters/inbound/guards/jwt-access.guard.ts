import { ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthGuard } from "@nestjs/passport";
import { IS_PUBLIC_KEY } from "../../../../common/decorators/public.decorator";
import { IS_OPTIONAL_AUTH_KEY } from "../../../../common/decorators/optional-auth.decorator";

@Injectable()
export class JwtAccessGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(), // 메서드 우선
      context.getClass(),   // 그다음 컨트롤러
    ]);
    if (isPublic) return true;

    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext, status?: any) {
    const req = context.switchToHttp().getRequest();
    const isOptional = this.reflector.getAllAndOverride<boolean>(IS_OPTIONAL_AUTH_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!isOptional) {
      return super.handleRequest(err, user, info, context, status); // 기존 동작 (필수 인증)
    }

    if (err) throw err;

    // 만료된 토큰은 비로그인 취급하지 않고 401 → 클라이언트가 재발급 시도
    if (info?.name === 'TokenExpiredError') {
      throw new UnauthorizedException('Access token expired');
    }

    // 토큰 없음 / 위조된 토큰 → 익명으로 통과
    return user || null;
  }
}