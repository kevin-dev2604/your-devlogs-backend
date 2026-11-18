import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CommentCreateDto {
  @IsNumber()
  @IsNotEmpty()
  public readonly devlogId!: number;

  @IsString()
  @IsOptional()
  public readonly body?: string;
}