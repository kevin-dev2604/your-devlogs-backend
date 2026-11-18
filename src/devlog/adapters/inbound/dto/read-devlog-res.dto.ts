import { Expose, plainToInstance, Transform } from "class-transformer";
import { Devlog } from "../../../domain/devlog.model";

export class ReadDevlogResDto {
  @Expose()
  public readonly devlogId!: number;
  @Expose()
  public readonly title!: string;
  @Expose()
  public readonly createdAt!: Date;
  @Expose()
  public readonly updatedAt!: Date;
  @Expose()
  @Transform(({ obj }) => obj.isPublished ? obj.publicId : undefined)
  public readonly publicId?: string;
  @Expose()
  public readonly categoryId?: number;
  @Expose()
  public readonly subTitle?: string;
  @Expose()
  public readonly contents?: string;
  @Expose()
  public readonly tags?: string[];
  @Expose()
  public readonly isPublished?: boolean;

  static fromModel(devlog: Devlog): ReadDevlogResDto {
    return plainToInstance(ReadDevlogResDto, devlog, {
      excludeExtraneousValues: true, // @Expose() 데코레이터가 있는 필드만 포함
    });
  }
}