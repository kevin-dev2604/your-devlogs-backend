import { applyDecorators } from "@nestjs/common";
import { IsString, IsStrongPassword, Matches, MinLength } from "class-validator";

export function IsPassword() {
  return applyDecorators(
    IsStrongPassword(
      {
        minLength: 8,
        minLowercase: 0,
        minUppercase: 0,
        minNumbers: 1,
        minSymbols: 1,
      },
      { message: '비밀번호는 8자 이상, 숫자, 특수문자를 포함해야 합니다.' },
    ),
    Matches(/[A-Za-z]/, { message: '비밀번호에 영문이 1개 이상 포함되어야 합니다.' }),
  );
}