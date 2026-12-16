import { Expose, plainToInstance, Transform, Type } from "class-transformer";
import { Devlog } from "../../../domain/devlog.model";
import { CommentResponseDto } from "../../../../comment/dto/comment-response.dto";
import { FileDownloadInfoDto } from "../../../../storage/adapters/inbound/dto/file-download-info.dto";
import { User } from "../../../../auth/domain/user.model";

export class ReadDevlogResDto {
  @Expose()
  public readonly devlogId!: number;
  @Expose()
  public readonly username!: string;
  @Expose()
  public readonly picture?: string;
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
  @Type(() => FileDownloadInfoDto)
  public readonly files?: FileDownloadInfoDto[];
  @Expose()
  public readonly readCnt!: number;
  @Expose()
  @Type(() => CommentResponseDto)
  public readonly comments?: CommentResponseDto[];
  @Expose()
  public readonly isPublished?: boolean;

  static from(devlog: Devlog, user?: User, files?: FileDownloadInfoDto[]): ReadDevlogResDto {
    const username = user?.usernameValue;
    const picture = user?.pictureValue;
    return plainToInstance(ReadDevlogResDto, { ...devlog.toProps(), username, picture, files }, {
      excludeExtraneousValues: true, // @Expose() 데코레이터가 있는 필드만 포함
    });
  }
}