import { IsEmail, IsNotEmpty } from 'class-validator';
import { IsPassword } from '../../../../common/decorators/is-password.decorator';

export class CreateUserDto {
  @IsNotEmpty()
  public readonly loginId!: string;

  @IsPassword()
  public readonly loginPw!: string;

  @IsNotEmpty()
  public readonly username!: string;

  @IsNotEmpty()
  @IsEmail({}, { message: '올바른 이메일 형식을 입력해주세요.' })
  public readonly email!: string;
}