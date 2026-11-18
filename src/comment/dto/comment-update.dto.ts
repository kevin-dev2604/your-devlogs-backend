import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CommentUpdateDto {
  @IsNumber()
  @IsNotEmpty()
  public readonly commentId!: number;

  @IsNumber()
  @IsNotEmpty()
  public readonly devlogId!: number;

  @IsString()
  @IsOptional()
  public readonly body?: string;
}