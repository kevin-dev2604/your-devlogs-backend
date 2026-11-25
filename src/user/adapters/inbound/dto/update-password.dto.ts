import { IsPassword } from "../../../../common/decorators/is-password.decorator";

export class UpdatePasswordDto {
  @IsPassword()
  public readonly oldPassword!: string;

  @IsPassword()
  public readonly newPassword!: string;
}