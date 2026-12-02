import { Expose, Transform } from "class-transformer";

export class CommentResponseDto {
  @Expose()
  public readonly commentId!: number;

  @Expose()
  public readonly userId!: number;

  @Expose()
  public readonly username!: string;

  @Expose()
  public readonly picture?: string;

  @Expose()
  public readonly body?: string;

  @Expose()
  @Transform(
    ({ value }) => (value ? new Date(value).toISOString() : value),
    { toPlainOnly: true },
  )
  public readonly createdAt!: Date;

  @Expose()
  @Transform(
    ({ value }) => (value ? new Date(value).toISOString() : value),
    { toPlainOnly: true },
  )
  public readonly updatedAt!: Date;
}