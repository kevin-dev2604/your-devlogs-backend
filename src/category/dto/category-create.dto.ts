import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CategoryCreateDto {
  @IsNumber()
  @IsOptional()
  public readonly parentCategoryId?: number;

  @IsString()
  @IsNotEmpty()
  public readonly label!: string;

  @IsNumber()
  @IsOptional()
  public readonly depth?: number;

  @IsBoolean()
  @IsOptional()
  public readonly isUse?: boolean;
}