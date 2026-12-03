import { applyDecorators, SetMetadata } from '@nestjs/common';
import { ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';

export const IS_OPTIONAL_AUTH_KEY = 'isOptionalAuth';
export const OptionalAuth = () => applyDecorators(
  SetMetadata(IS_OPTIONAL_AUTH_KEY, true),
  ApiBearerAuth('access-token'),
  ApiUnauthorizedResponse({
    description: '만료된 액세스 토큰을 보낸 경우 (토큰이 없으면 비로그인으로 처리됨)',
  }),
);