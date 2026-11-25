import { IsNotEmpty, MinLength } from "class-validator";
import { IsPassword } from "../../../../common/decorators/is-password.decorator";

export class AuthCredentialDto {
  @IsNotEmpty()
  public readonly loginId!: string;

  @IsPassword()
  public readonly loginPw!: string;

  constructor(loginId: string, loginPw: string) {
    this.loginId = loginId;
    this.loginPw = loginPw;
  }
}