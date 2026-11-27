import { Expose, Transform } from 'class-transformer';

export class CategoryResponseDto {
  @Expose()
  public readonly categoryId!: number;

  @Expose()
  public readonly parentCategoryId?: number;

  @Expose()
  public readonly label!: string;

  @Expose()
  public readonly depth!: number;

  @Expose()
  public readonly isUse!: boolean;

  @Expose()
  @Transform(({ value }) => value.toISOString()) // 날짜 포맷 변환 등
  public readonly createdAt!: Date;

  @Expose()
  @Transform(({ value }) => value.toISOString()) // 날짜 포맷 변환 등
  public readonly updatedAt!: Date;
}