import { Expose, Transform } from "class-transformer";

export class CommentResponseDto {
  @Expose()
  public readonly commentId!: number;

  @Expose()
  public readonly body?: string;

  @Expose()
  @Transform(({ value }) => value.toISOString()) // 날짜 포맷 변환 등
  public readonly createdAt!: Date;

  @Expose()
  @Transform(({ value }) => value.toISOString()) // 날짜 포맷 변환 등
  public readonly updatedAt!: Date;
}