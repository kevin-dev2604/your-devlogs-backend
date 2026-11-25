import { CommentResponseDto } from "../../../../comment/dto/comment-response.dto";
import { Devlog } from "../../../domain/devlog.model";
import { DevlogFileEntity } from "./devlog-file.entity";
import { DevlogTagEntity } from "./devlog-tag.entity";
import { DevlogEntity } from "./devlog.entity";

export class DevlogMapper {
  static toDomain(entity: DevlogEntity, comments: CommentResponseDto[]): Devlog {
    return Devlog.reconstitute({
      devlogId: entity.devlogId,
      userId: entity.userId,
      publicId: entity.publicId,
      categoryId: entity.categoryId,
      title: entity.title,
      subTitle: entity.subTitle,
      contents: entity.contents,
      tags: entity.tags?.map((tag) => tag.tagName),
      fileIds: entity.files?.map((file) => file.fileId),
      isPublished: entity.isPublished,
      comments,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  static toEntity(devlog: Devlog): DevlogEntity {
    const tags = this.toTagEntity(devlog);
    const files = this.toFileEntity(devlog);
    return Object.assign(new DevlogEntity(), { ...devlog.toProps(), tags, files });
  }

  static toTagEntity(devlog: Devlog): DevlogTagEntity[] {
    const devlogId = devlog.devlogId;
    const { tags } = devlog;
    return tags.map((tagName) => Object.assign(new DevlogTagEntity(), { devlogId, tagName }));
  }

  static toFileEntity(devlog: Devlog): DevlogFileEntity[] {
    const devlogId = devlog.devlogId;
    const { fileIds } = devlog;
    return fileIds.map((fileId) => Object.assign(new DevlogFileEntity(), { devlogId, fileId }));
  }
}