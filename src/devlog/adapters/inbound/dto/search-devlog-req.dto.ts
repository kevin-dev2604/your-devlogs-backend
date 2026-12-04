import { Type } from "class-transformer";
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional } from "class-validator";

type searchTarget = "TITLE" | "SUBTITLE" | "CONTENTS" | "TAG" | "CATEGORY";

export class SearchDevlogReqDto {
  @IsNumber()
  @IsNotEmpty()
  public readonly size!: number | 20;

  @IsNumber()
  @IsNotEmpty()
  public readonly page!: number;

  public readonly target!: searchTarget;

  @IsOptional()
  public readonly keyword?: string;

  public readonly isPublished?: boolean;
}